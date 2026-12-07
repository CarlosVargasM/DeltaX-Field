const field = id => document.getElementById(id);
const form = document.querySelector('form');
const table = document.querySelector('table');
const status = document.querySelector('output');
const download = field('download');
const geoExport = field('geo-export');
const country = field('country');
const submit = form.querySelector('button');
const key = 'deltax-field-v1';
let records = [];

function refresh() {
    records = JSON.parse(localStorage.getItem(key) ?? '[]');
    if (!Array.isArray(records)) throw new Error('El registro local tiene un formato inválido.');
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
        const latest = JSON.parse(localStorage.getItem(key) ?? '[]');
        localStorage.setItem(key, JSON.stringify([...latest, record]));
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
