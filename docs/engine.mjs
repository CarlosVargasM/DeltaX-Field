const timestampPattern = /^([0-9]{4})-([0-9]{2})-([0-9]{2})T(?:[01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9](?:\.[0-9]{1,6})?(?:Z|[+-](?:[01][0-9]|2[0-3]):[0-5][0-9])$/u;

function isValidTimestamp(value) {
  if (typeof value !== "string") return false;
  const match = timestampPattern.exec(value);
  if (!match || match[0] !== value) return false;

  const [, yearText, monthText, dayText] = match;
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);
  const leapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const daysInMonth = [31, leapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return year >= 1 && day >= 1 && day <= daysInMonth[month - 1];
}

function isObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function validateField(errors, record, field, valid) {
  const value = Object.hasOwn(record, field) ? record[field] : undefined;
  if (value === undefined || value === null || (typeof value === "string" && !value.trim())) {
    errors[field] = "required";
  } else if (!valid(value)) {
    errors[field] = "invalid";
  }
}

export function validateObservation(record) {
  if (!isObject(record)) return { record: "invalid" };

  const errors = {};
  for (const field of ["producer_id", "crop"]) {
    validateField(errors, record, field, (value) => typeof value === "string");
  }
  for (const [field, limit] of [["latitude", 90], ["longitude", 180]]) {
    validateField(errors, record, field, (value) => Number.isFinite(value) && Math.abs(value) <= limit);
  }
  validateField(errors, record, "observed_at", isValidTimestamp);
  if(record.territory!==undefined){const t=record.territory,allowed=['country_iso3','region','municipality','district','canton','community','parcel','native_id','status'];if(!isObject(t)||!['SLV','PER','DOM','PAN'].includes(t.country_iso3)||t.status!=='declared_unverified'||Object.entries(t).some(([k,v])=>!allowed.includes(k)||typeof v!=='string'||!v.trim()||v.length>100))errors.territory='invalid';}
  return errors;
}

export function exportObservations(entries, { includeSensitive = false } = {}) {
  if (!Array.isArray(entries)) throw new TypeError("Expected an array of observations.");

  const observations = Array.from(entries, (entry) => {
    if (!isObject(entry) || !["demo", "local"].includes(entry.kind) ||
        Object.keys(validateObservation(entry.observation)).length) {
      throw new TypeError("Cannot export an invalid observation.");
    }

    const { producer_id, crop, latitude, longitude, observed_at } = entry.observation;
    const observation = { crop, observed_at };
    if (includeSensitive === true) {
      Object.assign(observation, { producer_id, latitude, longitude });
      if(entry.observation.territory)observation.territory={...entry.observation.territory};
    }
    return { kind: entry.kind, observation };
  });
  return JSON.stringify({ schemaVersion: 1, observations }, null, 2);
}
