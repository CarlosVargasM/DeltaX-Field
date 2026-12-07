const field = id => document.getElementById(id);
const form = document.querySelector('form');
const table = document.querySelector('table');
const status = document.querySelector('output');
const download = field('download');
const backupFile = field('backup-file');
const restore = field('restore');
const geoExport = field('geo-export');
const country = field('country');
const submit = form.querySelector('button');
const key = 'deltax-field-v1';
const countries = new Set(Array.from(country.options, option => option.value));
let records = [];

function readRecords() {
    const stored = JSON.parse(localStorage.getItem(key) ?? '[]');
    if (!Array.isArray(stored)) throw new Error('El registro local tiene un formato inválido.');
    return stored;
}

function updateRecords(update) {
    const save = () => {
        const latest = readRecords();
        const added = update(latest);
        if (added.length) localStorage.setItem(key, JSON.stringify([...latest, ...added]));
        return added.length;
    };
    return navigator.locks ? navigator.locks.request(key, save) : save();
}

function refresh() {
    records = readRecords();
    table.tBodies[0].replaceChildren();
    for (const record of records.slice().reverse()) {
        const row = table.tBodies[0].insertRow();
        for (const value of [record.time, record.country, record.site, record.crop, record.lat, record.lon, record.note]) {
            row.insertCell().textContent = value;
        }
        const cell = row.insertCell();
        if (/^data:image\/(jpeg|png|webp);base64,/i.test(record.photo ?? '')) {
            const image = new Image(72);
            image.alt = 'Evidencia fotográfica';
            image.src = record.photo;
            cell.append(image);
        }
    }
    table.hidden = !records.length;
    download.disabled = !records.length;
    updateGeoExport();
    status.textContent = records.length + ' observaciones en este navegador';
}

function readPhoto(photo) {
    if (!photo) return Promise.resolve(null);
    if (photo.size > 750_000 || !['image/jpeg', 'image/png', 'image/webp'].includes(photo.type)) {
        throw new Error('Selecciona una foto JPEG, PNG o WebP de hasta 750 kB.');
    }
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error('No se pudo leer la foto.'));
        reader.readAsDataURL(photo);
    });
}

form.addEventListener('submit', async event => {
    event.preventDefault();
    submit.disabled = true;
    try {
        const record = {
            time: new Date().toISOString(), country: field('country').value,
            site: field('site').value.trim(), crop: field('crop').value.trim(),
            lat: field('lat').valueAsNumber, lon: field('lon').valueAsNumber, note: field('note').value.trim(),
        };
        if (!record.site || !record.crop || !record.note) throw new Error('Completa el código, cultivo y observación.');
        if (/^[=+@-]/.test(record.site)) throw new Error('El código de sitio no puede comenzar con =, +, @ o -.');
        record.photo = await readPhoto(field('photo').files[0]);
        await updateRecords(() => [record]);
        form.reset();
        field('country').value = record.country;
        refresh();
    } catch (error) {
        status.textContent = 'No se guardó la observación. ' + error.message;
    } finally {
        submit.disabled = false;
    }
});

function saveFile(content, mimeType, filename) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function updateGeoExport() {
    geoExport.disabled = !records.some(record => record.country === country.value);
}

function csvField(value) {
    let text = String(value);
    if (typeof value === 'string' && /^[=+@-]/.test(text)) text = "'" + text;
    return '"' + text.replaceAll('"', '""') + '"';
}

country.addEventListener('change', updateGeoExport);
download.addEventListener('click', () => {
    saveFile(JSON.stringify(records, null, 2), 'application/json', 'DeltaX-Field.json');
});
geoExport.addEventListener('click', () => {
    const rows = records.flatMap((record, index) => record.country === country.value ?
        [[record.site, 'Field / ' + record.time + ' / ' + (index + 1), record.lon, record.lat]
            .map(csvField).join(',')] : []);
    saveFile(['parcela,evidencia,longitud,latitud', ...rows].join('\r\n'),
        'text/csv;charset=utf-8', 'DeltaX-Field-GeoVerify.csv');
});

function parseBackup(text) {
    const input = JSON.parse(text);
    if (!Array.isArray(input)) throw new Error('El respaldo debe contener una lista de observaciones.');
    return input.map((record, index) => {
        const { time, country: countryName, site, crop, lat, lon, note, photo = null } = record ?? {};
        const validText = (value, max) => typeof value === 'string' && value.trim() && value.length <= max;
        const timestamp = typeof time === 'string' ? Date.parse(time) : NaN;
        const photoPattern = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/;
        const validPhoto = photo === null ||
            (typeof photo === 'string' && photo.length <= 1_000_023 && photoPattern.test(photo));
        if (!Number.isFinite(timestamp) || new Date(timestamp).toISOString() !== time ||
            !countries.has(countryName) || !validText(site, 120) || /^[=+@-]/.test(site.trim()) ||
            !validText(crop, 120) || !validText(note, 4000) || !validPhoto ||
            !Number.isFinite(lat) || Math.abs(lat) > 90 || !Number.isFinite(lon) || Math.abs(lon) > 180) {
            throw new Error('Observación inválida en la posición ' + (index + 1) + '.');
        }
        return { time, country: countryName, site, crop, lat, lon, note, photo };
    });
}

function recordKey(record) {
    return JSON.stringify([record.time, record.country, record.site, record.crop,
        record.lat, record.lon, record.note, record.photo ?? null]);
}

backupFile.addEventListener('change', () => {
    restore.disabled = !backupFile.files.length;
});
restore.addEventListener('click', async () => {
    const file = backupFile.files[0];
    if (!file) return;
    restore.disabled = true;
    backupFile.disabled = true;
    try {
        if (file.size > 10_000_000) throw new Error('El respaldo supera 10 MB.');
        const incoming = parseBackup(await file.text());
        const added = await updateRecords(latest => {
            const known = new Set(latest.map(recordKey));
            return incoming.filter(record => {
                const identity = recordKey(record);
                if (known.has(identity)) return false;
                known.add(identity);
                return true;
            });
        });
        refresh();
        status.textContent += ' · ' + added + ' importadas, ' + (incoming.length - added) + ' duplicadas.';
    } catch (error) {
        const message = error instanceof SyntaxError ? 'El respaldo debe ser JSON válido.' : error.message;
        status.textContent = 'No se importó el respaldo. ' + message;
    } finally {
        backupFile.disabled = false;
        restore.disabled = !backupFile.files.length;
    }
});

const header = table.tHead.insertRow();
for (const name of ['Fecha UTC', 'País', 'Sitio', 'Cultivo', 'Latitud', 'Longitud', 'Observación', 'Foto']) {
    const cell = document.createElement('th');
    cell.scope = 'col';
    cell.textContent = name;
    header.append(cell);
}
try {
    refresh();
} catch (error) {
    status.textContent = error.message;
}
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./offline.js').catch(() => {
        status.textContent += ' · La instalación sin conexión no está disponible.';
    });
}
