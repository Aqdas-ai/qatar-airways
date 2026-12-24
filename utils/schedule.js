const AIRPORTS = [
    { code: 'DOH', city: 'Doha', name: 'Hamad International', country: 'Qatar', lat: 25.27, lon: 51.61, tz: 3 },
    { code: 'ISB', city: 'Islamabad', name: 'Islamabad International', country: 'Pakistan', lat: 33.55, lon: 72.83, tz: 5 },
    { code: 'LHE', city: 'Lahore', name: 'Allama Iqbal International', country: 'Pakistan', lat: 31.52, lon: 74.40, tz: 5 },
    { code: 'KHI', city: 'Karachi', name: 'Jinnah International', country: 'Pakistan', lat: 24.91, lon: 67.16, tz: 5 },
    { code: 'LHR', city: 'London', name: 'Heathrow', country: 'United Kingdom', lat: 51.47, lon: -0.45, tz: 0 },
    { code: 'JFK', city: 'New York', name: 'John F. Kennedy', country: 'United States', lat: 40.64, lon: -73.78, tz: -5 },
    { code: 'YYZ', city: 'Toronto', name: 'Pearson International', country: 'Canada', lat: 43.68, lon: -79.63, tz: -5 },
    { code: 'SYD', city: 'Sydney', name: 'Kingsford Smith', country: 'Australia', lat: -33.94, lon: 151.18, tz: 11 },
    { code: 'IST', city: 'Istanbul', name: 'Istanbul Airport', country: 'Türkiye', lat: 41.26, lon: 28.74, tz: 3 },
    { code: 'DXB', city: 'Dubai', name: 'Dubai International', country: 'United Arab Emirates', lat: 25.25, lon: 55.36, tz: 4 },
    { code: 'DEL', city: 'Delhi', name: 'Indira Gandhi International', country: 'India', lat: 28.56, lon: 77.10, tz: 5.5 },
    { code: 'FRA', city: 'Frankfurt', name: 'Frankfurt Airport', country: 'Germany', lat: 50.04, lon: 8.56, tz: 1 },
    { code: 'CDG', city: 'Paris', name: 'Charles de Gaulle', country: 'France', lat: 49.01, lon: 2.55, tz: 1 },
    { code: 'HND', city: 'Tokyo', name: 'Haneda', country: 'Japan', lat: 35.55, lon: 139.78, tz: 9 }
];
const BY_CODE = Object.fromEntries(AIRPORTS.map((a) => [a.code, a]));
const CABINS = { Economy: 1, Business: 3.1 };
const SLOTS = [75, 400, 595, 860, 1145, 1365];

const hash = (text) => [...text].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const pad = (n) => String(n).padStart(2, '0');
const hhmm = (d) => `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`;

const distanceKm = (a, b) => {
    const r = Math.PI / 180, dLat = (b.lat - a.lat) * r, dLon = (b.lon - a.lon) * r;
    const x = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLon / 2) ** 2;
    return 12742 * Math.asin(Math.sqrt(x));
};

const bookableDates = () => Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setUTCDate(d.getUTCDate() + i);
    return d.toISOString().slice(0, 10);
});

const flightsFor = (from, to, date, cabin = 'Economy') => {
    const a = BY_CODE[from], b = BY_CODE[to];
    if (!a || !b || from === to || !CABINS[cabin]) return [];

    const direct = from === 'DOH' || to === 'DOH';
    const hub = BY_CODE.DOH;
    const km = direct ? distanceKm(a, b) : distanceKm(a, hub) + distanceKm(hub, b);
    const flyMin = Math.round(km / 830 * 60 + (direct ? 35 : 70));
    const minutes = direct ? flyMin : flyMin + 100;
    const h = hash(from + to);
    const [y, m, d] = date.split('-').map(Number);

    return [0, 2, 4].map((k) => SLOTS[(h + k) % 6]).sort((x, y2) => x - y2).map((slot, i) => {
        const depUtc = Date.UTC(y, m - 1, d, 0, slot) - a.tz * 3600000;
        if (date === bookableDates()[0] && depUtc < Date.now() + 3 * 3600000) return null;
        const arrLocal = new Date(depUtc + minutes * 60000 + b.tz * 3600000);
        const swing = 0.88 + (hash(from + to + date + slot) % 25) / 100;
        const fare = (km * 0.085 + 90) * (direct ? 1 : 0.92) * swing * CABINS[cabin];
        return {
            flightNumber: 'QR' + (100 + (h + i * 37) % 800),
            originCode: from, destinationCode: to, origin: a.city, destination: b.city,
            departureTime: hhmm(new Date(Date.UTC(y, m - 1, d, 0, slot))),
            arrivalTime: hhmm(arrLocal),
            arrivalDayOffset: Math.round((Date.UTC(arrLocal.getUTCFullYear(), arrLocal.getUTCMonth(), arrLocal.getUTCDate()) - Date.UTC(y, m - 1, d)) / 86400000),
            durationMinutes: minutes, stops: direct ? 0 : 1, via: direct ? '' : 'DOH',
            cabin, price: Math.round(fare / 5) * 5
        };
    }).filter(Boolean);
};

const findFlight = (from, to, date, flightNumber, cabin) =>
    bookableDates().includes(date) ? flightsFor(from, to, date, cabin).find((f) => f.flightNumber === flightNumber) : null;

module.exports = { AIRPORTS, CABINS, bookableDates, flightsFor, findFlight };
