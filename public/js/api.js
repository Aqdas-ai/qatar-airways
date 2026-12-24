
const api = async (url, method = 'GET', body = null) => {
    const options = { method, headers: {} };

    if (body) {
        options.headers['Content-Type'] = 'application/json';
        options.body = JSON.stringify(body);
    }

    const response = await fetch(url, options);
    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message);
    }

    return data;
};

const showMessage = (element, text, isError = false) => {
    element.textContent = text;
    element.className = isError ? 'my-4 text-red-700' : 'my-4 text-green-700';
};

const formatDate = (isoString) => {
    return new Date(isoString).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC'
    });
};

const dateForInput = (isoString) => isoString.slice(0, 10);

const makeElement = (tag, className, text = '') => {
    const element = document.createElement(tag);
    element.className = className;
    element.textContent = text;
    return element;
};


const usd = (n) => '$' + Number(n).toLocaleString('en-US');
const duration = (m) => `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}m`;
const dayLabel = (iso) => new Date(iso + 'T00:00:00Z').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });

let metaCache = null;
const loadMeta = async () => (metaCache = metaCache || await api('/api/flights/airports'));

const fillAirports = (select, airports, placeholder) => {
    select.innerHTML = '';
    select.add(new Option(placeholder, ''));
    const groups = {};

    airports.forEach((a) => {
        if (!groups[a.country]) {
            groups[a.country] = document.createElement('optgroup');
            groups[a.country].label = a.country;
            select.appendChild(groups[a.country]);
        }
        groups[a.country].appendChild(new Option(`${a.city} (${a.code}) - ${a.name}`, a.code));
    });
};
