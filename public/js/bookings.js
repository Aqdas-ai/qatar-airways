const message = document.getElementById('message');
const bookingList = document.getElementById('bookingList');
const filterEmail = document.getElementById('filterEmail');
const filterRef = document.getElementById('filterRef');

const statusColour = { Confirmed: 'bg-green-100 text-green-800', Pending: 'bg-amber-100 text-amber-800', Cancelled: 'bg-gray-200 text-gray-600' };

const loadBookings = async () => {
    try {
        const query = new URLSearchParams({ email: filterEmail.value.trim() });
        if (filterRef.value.trim()) query.set('ref', filterRef.value.trim());

        const bookings = await api('/api/bookings?' + query);

        bookingList.innerHTML = '';

        if (!bookings.length) {
            bookingList.appendChild(makeElement('p', 'text-gray-500', 'No bookings found for these details.'));
            return;
        }

        bookings.forEach((booking) => bookingList.appendChild(makeBookingItem(booking)));

    } catch (error) {
        showMessage(message, error.message, true);
    }
};

const makeBookingItem = (b) => {
    const item = makeElement('div', 'bg-white p-5 rounded-xl shadow');

    const top = makeElement('div', 'flex justify-between items-start gap-3 mb-3');
    top.appendChild(makeElement('p', 'text-xl font-bold tracking-widest text-[#5c0a29]', b.bookingRef || 'Old booking'));
    top.appendChild(makeElement('span', 'text-xs font-semibold px-3 py-1 rounded-full ' + statusColour[b.status], b.status));
    item.appendChild(top);

    const route = `${b.originCode ? b.departureTime + ' ' + b.originCode : b.origin} → ${b.arrivalTime ? b.arrivalTime + (b.arrivalDayOffset ? ` +${b.arrivalDayOffset}` : '') + ' ' : ''}${b.destinationCode || b.destination}`;
    item.appendChild(makeElement('p', 'text-lg font-semibold', route));
    item.appendChild(makeElement('p', 'text-sm text-gray-600',
        `${b.flightNumber || ''} · ${formatDate(b.travelDate)} · ${b.cabin}${b.durationMinutes ? ' · ' + duration(b.durationMinutes) : ''}${b.via ? ' · via ' + b.via : ''}`));

    (b.passengerList || []).forEach((p, i) =>
        item.appendChild(makeElement('p', 'text-sm mt-1', `${i + 1}. ${p.firstName} ${p.lastName} · Passport ${p.passport}`)));

    if (b.totalPrice) item.appendChild(makeElement('p', 'font-bold mt-3', `Total: ${usd(b.totalPrice)}`));

    const actions = makeElement('div', 'flex gap-3 mt-4');
    const edit = makeElement('a', 'border border-[#5c0a29] text-[#5c0a29] px-5 py-2 rounded font-semibold hover:bg-gray-50', 'Change booking');
    edit.href = 'book.html?edit=' + b._id;
    const del = makeElement('button', 'border border-red-700 text-red-700 px-5 py-2 rounded font-semibold hover:bg-red-50', 'Cancel booking');
    del.addEventListener('click', () => deleteBooking(b));
    actions.appendChild(edit);
    actions.appendChild(del);
    item.appendChild(actions);

    return item;
};

const deleteBooking = async (b) => {
    const total = b.totalPrice || 0;
    const refund = Math.max(total - 50, 0);

    if (!confirm(`Cancel booking ${b.bookingRef || ''}?\n\nTicket amount: ${usd(total)}\nCancellation fee: $50\nYou will be refunded: ${usd(refund)}\n\nThis cannot be undone.`)) return;

    try {
        const result = await api(`/api/bookings/${b._id}`, 'DELETE');
        await loadBookings();
        showMessage(message, '✓ ' + result.message);
    } catch (error) {
        showMessage(message, error.message, true);
    }
};

document.getElementById('filterForm').addEventListener('submit', (event) => {
    event.preventDefault();
    showMessage(message, '');
    loadBookings();
});

const startEmail = new URLSearchParams(location.search).get('email');
if (startEmail) { filterEmail.value = startEmail; loadBookings(); }
