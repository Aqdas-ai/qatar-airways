const status = document.getElementById('status');

const send = async (url, options) => {
    const response = await fetch(url, options);
    const data = await response.json();
    if (response.status === 403) window.location.href = 'login.html';
    status.textContent = response.ok ? 'Done.' : data.message;
    if (!response.ok) throw new Error(data.message);
    load();
};

const button = (text, action) => {
    const element = makeElement('button', '', text);
    element.addEventListener('click', () => confirm(text + '?') && action());
    return element;
};

const load = async () => {
    const images = await api('/api/content/images');
    const { alerts, settings } = await api('/api/content/page/admin');
    if (settings) document.querySelector('[name="siteName"]').placeholder = settings.siteName;

    document.getElementById('alerts').replaceChildren(...alerts.map((alert) => {
        const row = makeElement('li', 'flex justify-between bg-white p-2', `${alert.label} ${alert.title}`);
        row.append(button('Delete', () => send(`/api/content/alerts/${alert._id}`, { method: 'DELETE' })));
        return row;
    }));

    document.getElementById('images').replaceChildren(...images.map((image) => {
        const card = makeElement('div', 'bg-white p-3 space-y-2');
        const preview = Object.assign(makeElement('img', 'h-28 w-full object-contain'), { src: image.path });
        const input = Object.assign(makeElement('input', 'w-full'), { type: 'file', accept: 'image/*' });
        input.addEventListener('change', () => {
            const body = new FormData();
            body.append('image', input.files[0]);
            send(`/api/content/images/${image._id}`, { method: 'PUT', body });
        });
        card.append(preview, makeElement('p', 'text-sm', `${image.page} #${image.number}: ${image.label}`), input,
            button('Delete', () => send(`/api/content/images/${image._id}`, { method: 'DELETE' })));
        return card;
    }));
};

const onSubmit = (id, action) => document.getElementById(id).addEventListener('submit', async (event) => {
    event.preventDefault();
    await action(new FormData(event.target));
    event.target.reset();
});
const json = (method, form) => ({ method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.fromEntries(form)) });

onSubmit('settings', (form) => send('/api/content/settings', json('PUT', form)));
onSubmit('alertForm', (form) => send('/api/content/alerts', json('POST', form)));
onSubmit('imageForm', (form) => send('/api/content/images', { method: 'POST', body: form }));
load();
