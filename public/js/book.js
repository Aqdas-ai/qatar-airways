const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const editId = params.get('edit');
const state = { meta: null, date: null, flight: null, prices: {}, prefill: null };

const goTo = (step) => {
    [1, 2, 3, 4].forEach((i) => $('step' + i).classList.toggle('hidden', i !== step));
    document.querySelectorAll('[data-dot]').forEach((dot) => {
        dot.className = 'flex-1 text-center py-2 rounded ' +
            (Number(dot.dataset.dot) <= step ? 'bg-[#5c0a29] text-white' : 'bg-gray-200 text-gray-500');
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
};

const arrival = (f) => f.arrivalTime + (f.arrivalDayOffset ? ` +${f.arrivalDayOffset}` : '');
const stopsText = (f) => (f.stops ? `1 stop via ${f.via || 'DOH'}` : 'Direct');
const pax = () => Number($('pax').value);

const flightBlock = (f, date) => {
    const box = makeElement('div', '');
    box.appendChild(makeElement('p', 'text-xs text-gray-500', `${f.flightNumber} · ${dayLabel(date)} · ${f.cabin}`));
    box.appendChild(makeElement('p', 'text-lg font-semibold',
        `${f.departureTime} ${f.originCode} → ${arrival(f)} ${f.destinationCode}`));
    box.appendChild(makeElement('p', 'text-sm text-gray-600',
        `${f.origin} to ${f.destination} · ${duration(f.durationMinutes)} · ${stopsText(f)}`));
    return box;
};

const renderDates = () => {
    $('dates').innerHTML = '';
    state.meta.dates.forEach((date) => {
        const btn = makeElement('button', 'border rounded-lg p-2 text-center text-xs ' +
            (date === state.date ? 'bg-[#5c0a29] text-white border-[#5c0a29]' : 'bg-white hover:border-[#5c0a29]'));
        btn.type = 'button';
        btn.appendChild(makeElement('div', 'font-semibold', dayLabel(date)));
        const low = state.prices[date];
        btn.appendChild(makeElement('div', 'mt-1', low ? 'from ' + usd(low) : (date in state.prices ? 'No flights' : '–')));
        btn.addEventListener('click', () => { state.date = date; search(); });
        $('dates').appendChild(btn);
    });
};

const search = async () => {
    state.flight = null;
    state.prices = {};
    renderDates();
    $('results').innerHTML = '';
    showMessage($('message'), '');

    const from = $('from').value, to = $('to').value;

    if (!from || !to) return $('results').appendChild(makeElement('p', 'text-gray-500', 'Choose where you are flying from and to.'));
    if (from === to) return showMessage($('message'), 'Departure and destination must be different airports.', true);
    if (!state.date) return $('results').appendChild(makeElement('p', 'text-gray-500', 'Pick a travel day.'));

    try {
        const data = await api(`/api/flights/search?from=${from}&to=${to}&date=${state.date}&cabin=${$('cabin').value}`);
        data.days.forEach((d) => { state.prices[d.date] = d.lowest; });
        renderDates();

        if (!data.flights.length) {
            return $('results').appendChild(makeElement('p', 'text-gray-500', 'No flights left on this day. Try another day.'));
        }
        data.flights.forEach((f) => $('results').appendChild(flightCard(f)));

    } catch (error) {
        showMessage($('message'), error.message, true);
    }
};

const flightCard = (f) => {
    const card = makeElement('div', 'bg-white p-4 rounded-xl shadow flex flex-col sm:flex-row sm:items-center gap-3 justify-between');
    card.appendChild(flightBlock(f, state.date));

    const side = makeElement('div', 'sm:text-right');
    side.appendChild(makeElement('p', 'text-xl font-bold text-[#5c0a29]', usd(f.price)));
    side.appendChild(makeElement('p', 'text-xs text-gray-500 mb-2', pax() > 1 ? `per person · ${usd(f.price * pax())} total` : 'per person'));
    const btn = makeElement('button', 'bg-[#5c0a29] text-white px-5 py-2 rounded font-semibold', 'Select');
    btn.addEventListener('click', () => { state.flight = f; buildPassengerForms(); goTo(2); });
    side.appendChild(btn);
    card.appendChild(side);
    return card;
};

const buildPassengerForms = () => {
    $('flightSummary').innerHTML = '';
    $('flightSummary').appendChild(flightBlock(state.flight, state.date));
    $('passengerFields').innerHTML = '';

    for (let i = 0; i < pax(); i++) {
        const old = state.prefill?.passengerList?.[i] || {};
        const box = makeElement('div', 'bg-white p-5 rounded-xl shadow');
        box.appendChild(makeElement('h2', 'font-semibold mb-3', `Passenger ${i + 1}${i === 0 ? ' (lead)' : ''}`));
        const grid = makeElement('div', 'grid gap-3 md:grid-cols-2');

        [['firstName', 'First name (as on passport)', 'text', old.firstName],
         ['lastName', 'Last name (as on passport)', 'text', old.lastName],
         ['passport', 'Passport number', 'text', old.passport],
         ['dob', 'Date of birth', 'date', old.dob && old.dob.slice(0, 10)]].forEach(([name, label, type, value]) => {
            const wrap = makeElement('label', 'block text-xs text-gray-500', label);
            const input = makeElement('input', 'mt-1 w-full border p-3 rounded text-sm text-gray-900');
            input.type = type; input.name = `${name}-${i}`; input.required = true; input.value = value || '';
            if (type === 'date') input.max = new Date().toISOString().slice(0, 10);
            wrap.appendChild(input);
            grid.appendChild(wrap);
        });
        box.appendChild(grid);
        $('passengerFields').appendChild(box);
    }

    $('passengerForm').elements['email'].value = state.prefill?.email || $('passengerForm').elements['email'].value;
    $('passengerForm').elements['phone'].value = state.prefill?.phone || $('passengerForm').elements['phone'].value;
};

const collectBooking = () => {
    const form = $('passengerForm').elements;
    return {
        email: form['email'].value, phone: form['phone'].value,
        originCode: state.flight.originCode, destinationCode: state.flight.destinationCode,
        travelDate: state.date, flightNumber: state.flight.flightNumber, cabin: state.flight.cabin,
        passengerList: Array.from({ length: pax() }, (_, i) => ({
            firstName: form[`firstName-${i}`].value.trim(), lastName: form[`lastName-${i}`].value.trim(),
            passport: form[`passport-${i}`].value.trim(), dob: form[`dob-${i}`].value
        }))
    };
};

$('passengerForm').addEventListener('submit', (event) => {
    event.preventDefault();
    const data = collectBooking();
    const total = state.flight.price * data.passengerList.length;

    $('review').innerHTML = '';
    $('review').appendChild(flightBlock(state.flight, state.date));
    data.passengerList.forEach((p, i) =>
        $('review').appendChild(makeElement('p', 'text-sm border-t pt-3',
            `${i + 1}. ${p.firstName} ${p.lastName} · Passport ${p.passport.toUpperCase()} · Born ${formatDate(p.dob)}`)));
    $('review').appendChild(makeElement('p', 'text-sm border-t pt-3', `Contact: ${data.email}${data.phone ? ' · ' + data.phone : ''}`));
    $('review').appendChild(makeElement('p', 'text-xl font-bold text-[#5c0a29] border-t pt-3',
        `Total: ${usd(total)}  (${data.passengerList.length} × ${usd(state.flight.price)})`));
    $('review').appendChild(makeElement('p', 'text-xs text-gray-500',
        'Cancelling a confirmed booking later costs a USD 50 fee; the rest is refunded.'));
    goTo(3);
});

$('confirmBtn').addEventListener('click', async () => {
    $('confirmBtn').disabled = true;

    try {
        const booking = await api(editId ? `/api/bookings/${editId}` : '/api/bookings', editId ? 'PUT' : 'POST', collectBooking());

        $('done').innerHTML = '';
        $('done').appendChild(makeElement('p', 'text-green-700 font-semibold', editId ? '✓ Booking updated' : '✓ Booking confirmed'));
        $('done').appendChild(makeElement('p', 'text-sm text-gray-500 mt-3', 'Booking reference'));
        $('done').appendChild(makeElement('p', 'text-4xl font-bold tracking-widest text-[#5c0a29] mb-4', booking.bookingRef || ''));
        $('done').appendChild(flightBlock(state.flight, state.date));
        $('done').appendChild(makeElement('p', 'mt-3 text-sm', `Passengers: ${booking.passengerList.map((p) => p.firstName + ' ' + p.lastName).join(', ')}`));
        $('done').appendChild(makeElement('p', 'mt-1 text-sm', `Total paid: ${usd(booking.totalPrice)}`));
        goTo(4);
        showMessage($('message'), '');

    } catch (error) {
        showMessage($('message'), error.message, true);
        goTo(3);
    } finally {
        $('confirmBtn').disabled = false;
    }
});

$('back1').addEventListener('click', () => goTo(1));
$('back2').addEventListener('click', () => goTo(2));
$('swap').addEventListener('click', () => { [$('from').value, $('to').value] = [$('to').value, $('from').value]; search(); });
['from', 'to', 'cabin', 'pax'].forEach((id) => $(id).addEventListener('change', search));

(async () => {
    try {
        state.meta = await loadMeta();
        fillAirports($('from'), state.meta.airports, 'Select departure airport');
        fillAirports($('to'), state.meta.airports, 'Select arrival airport');

        let source = { originCode: params.get('from'), destinationCode: params.get('to'), travelDate: params.get('date'), cabin: params.get('cabin'), passengers: params.get('pax') };

        if (editId) {
            const booking = await api(`/api/bookings/${editId}`);
            state.prefill = booking;
            source = { ...booking, travelDate: booking.travelDate.slice(0, 10) };
            $('title').textContent = 'Change booking ' + booking.bookingRef;
            $('editNote').textContent = `Currently: ${booking.flightNumber} on ${formatDate(booking.travelDate)} (${booking.originCode} → ${booking.destinationCode}). Change the route, day or flight, or just update the passenger details. The new price is calculated automatically.`;
            $('editNote').classList.remove('hidden');
            $('confirmBtn').textContent = 'Save changes';
        }

        $('from').value = source.originCode || '';
        $('to').value = source.destinationCode || '';
        $('cabin').value = source.cabin || 'Economy';
        $('pax').value = source.passengers || 1;
        state.date = state.meta.dates.includes(source.travelDate) ? source.travelDate : state.meta.dates[0];

        goTo(1);
        search();

    } catch (error) {
        showMessage($('message'), error.message, true);
    }
})();
