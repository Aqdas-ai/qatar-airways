const flightForm = document.getElementById('flightForm');
const submitBtn = document.getElementById('submitBtn');
const cancelEditBtn = document.getElementById('cancelEditBtn');
const message = document.getElementById('message');
const searchForm = document.getElementById('searchForm');
const searchOrigin = document.getElementById('searchOrigin');
const searchDestination = document.getElementById('searchDestination');
const searchDate = document.getElementById('searchDate');
const showAllBtn = document.getElementById('showAllBtn');
const flightList = document.getElementById('flightList');

let editingId = null;


const resetForm = () => {
    editingId = null;
    flightForm.reset();
    cancelEditBtn.classList.add('hidden');
    submitBtn.textContent = 'Add Flight';
};

const startEdit = (flight) => {
    editingId = flight._id;

    flightForm.elements['flightNumber'].value = flight.flightNumber;
    flightForm.elements['origin'].value = flight.origin;
    flightForm.elements['destination'].value = flight.destination;
    flightForm.elements['departureDate'].value = dateForInput(flight.departureDate);
    flightForm.elements['price'].value = flight.price;

    cancelEditBtn.classList.remove('hidden');
    submitBtn.textContent = 'Update Flight';

    window.scrollTo({ top: 0, behavior: 'smooth' });
};

cancelEditBtn.addEventListener('click', resetForm);


const loadFlights = async () => {
    try {
        const params = new URLSearchParams();

        if (searchOrigin.value.trim()) params.set('origin', searchOrigin.value.trim());
        if (searchDestination.value.trim()) params.set('destination', searchDestination.value.trim());
        if (searchDate.value) params.set('date', searchDate.value);

        const query = params.toString();

        const flights = await api('/api/flights' + (query ? '?' + query : ''));

        flightList.innerHTML = '';

        if (flights.length === 0) {
            flightList.appendChild(makeElement('p', 'text-gray-500', 'No flights found.'));
            return;
        }

        flights.forEach((flight) => flightList.appendChild(makeFlightItem(flight)));

    } catch (error) {
        showMessage(message, error.message, true);
    }
};

const makeFlightItem = (flight) => {
    const item = makeElement('div', 'border p-4 rounded mb-3');

    item.appendChild(makeElement('h3', 'font-bold', `${flight.flightNumber}  ·  ${flight.origin} → ${flight.destination}`));
    item.appendChild(makeElement('p', '', formatDate(flight.departureDate)));
    item.appendChild(makeElement('p', 'mb-2', `USD ${flight.price}`));

    const bookParams = new URLSearchParams({
        origin: flight.origin,
        destination: flight.destination,
        travelDate: dateForInput(flight.departureDate)
    });

    const bookLink = makeElement('a', 'text-green-700 underline mr-3', 'Book');
    bookLink.href = 'bookings.html?' + bookParams.toString();

    const editBtn = makeElement('button', 'text-blue-700 underline mr-3', 'Edit');
    editBtn.addEventListener('click', () => startEdit(flight));

    const deleteBtn = makeElement('button', 'text-red-700 underline', 'Delete');
    deleteBtn.addEventListener('click', () => deleteFlight(flight._id));

    item.appendChild(bookLink);
    item.appendChild(editBtn);
    item.appendChild(deleteBtn);

    return item;
};


flightForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const data = Object.fromEntries(new FormData(flightForm));
    data.price = Number(data.price);

    try {
        if (editingId) {
            await api(`/api/flights/${editingId}`, 'PUT', data);
            showMessage(message, 'Flight updated successfully!');
        } else {
            await api('/api/flights', 'POST', data);
            showMessage(message, 'Flight added successfully!');
        }

        resetForm();
        loadFlights();

    } catch (error) {
        showMessage(message, error.message, true);
    }
});


const deleteFlight = async (id) => {
    if (!confirm('Delete this flight?')) return;

    try {
        await api(`/api/flights/${id}`, 'DELETE');

        if (editingId === id) resetForm();

        showMessage(message, 'Flight deleted.');
        loadFlights();

    } catch (error) {
        showMessage(message, error.message, true);
    }
};


searchForm.addEventListener('submit', (event) => {
    event.preventDefault();
    loadFlights();
});

showAllBtn.addEventListener('click', () => {
    searchOrigin.value = '';
    searchDestination.value = '';
    searchDate.value = '';
    loadFlights();
});


const urlParams = new URLSearchParams(window.location.search);

searchOrigin.value = urlParams.get('origin') || '';
searchDestination.value = urlParams.get('destination') || '';
searchDate.value = urlParams.get('date') || '';

loadFlights();
