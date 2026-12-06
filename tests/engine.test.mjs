import assert from "node:assert/strict";
import test from "node:test";
import { exportObservations, validateObservation } from "../docs/engine.mjs";

const observation = {
  producer_id: "demo-productor",
  crop: "trigo",
  latitude: -90,
  longitude: 180,
  observed_at: "2000-02-29T12:00:00.123456-03:00",
};

test("validates coordinate limits, offsets and leap days", () => {
  assert.deepEqual(validateObservation(observation), {});
  assert.deepEqual(validateObservation({ ...observation, latitude: 90, longitude: -180 }), {});
});

test("reports missing and invalid fields without coercion", () => {
  assert.deepEqual(validateObservation(null), { record: "invalid" });
  assert.deepEqual(validateObservation({ producer_id: " ", crop: 1, latitude: true, longitude: "1" }), {
    producer_id: "required",
    crop: "invalid",
    latitude: "invalid",
    longitude: "invalid",
    observed_at: "required",
  });
  for (const latitude of [NaN, Infinity, -90.01]) {
    assert.deepEqual(validateObservation({ ...observation, latitude }), { latitude: "invalid" });
  }
});

test("rejects impossible timestamps and noncanonical formats", () => {
  for (const observed_at of [
    "0000-01-01T12:00:00Z",
    "1900-02-29T12:00:00Z",
    "2026-02-30T12:00:00Z",
    "2026-13-01T12:00:00Z",
    "2026-01-01T24:00:00Z",
    "2026-01-01T12:00:60Z",
    "2026-01-01T12:00:00",
    "2026-01-01T12:00:00+03:60",
    "2026-01-01T12:00:00Z\n",
  ]) {
    assert.deepEqual(validateObservation({ ...observation, observed_at }), { observed_at: "invalid" });
  }
});

test("exports only allowlisted fields and omits sensitive fields by default", () => {
  const entries = [{ kind: "demo", privateField: "ignored", observation: { ...observation, note: "ignored" } }];
  const expected = {
    schemaVersion: 1,
    observations: [{ kind: "demo", observation: { crop: observation.crop, observed_at: observation.observed_at } }],
  };
  assert.deepEqual(JSON.parse(exportObservations(entries)), expected);
  assert.deepEqual(JSON.parse(exportObservations(entries, { includeSensitive: "true" })), expected);
  assert.deepEqual(JSON.parse(exportObservations(entries, { includeSensitive: true })), {
    schemaVersion: 1,
    observations: [{ kind: "demo", observation }],
  });
});

test("rejects invalid observations and unknown provenance before exporting", () => {
  assert.throws(() => exportObservations([{ kind: "real", observation }]), TypeError);
  assert.throws(() => exportObservations([{ kind: "local", observation: {} }]), TypeError);
  assert.throws(() => exportObservations(new Array(1)), TypeError);
});
