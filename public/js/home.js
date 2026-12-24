document.addEventListener('DOMContentLoaded', () => {

    const tabs = [...document.querySelectorAll('[role="tab"]')];

    tabs.forEach((tab) => tab.addEventListener('click', () => {
        const label = tab.textContent.trim();

        if (label === 'Manage / Check in') {
            window.location.href = 'bookings.html';
            return;
        }

        if (label === 'Flight status') {
            window.location.href = 'book.html';
            return;
        }

        tabs.forEach((item) => item.setAttribute('aria-selected', String(item === tab)));

        const panel = document.querySelector('#booking .p-5, #booking .p-7, #booking .p-8');
        if (!panel) return;

        const message = {
            'Book a flight': 'Enter your journey details below to search available flights.',
            'Stopover / Packages': 'Explore stopover and holiday package options. This demo does not make live bookings.'
        }[label];

        let note = document.getElementById('booking-tab-note');

        if (!note) {
            note = document.createElement('p');
            note.id = 'booking-tab-note';
            note.className = 'mb-5 text-sm text-gray-500';
            panel.prepend(note);
        }

        note.textContent = message || '';
    }));


    const searchButton = document.getElementById('searchFlightsBtn');
    const fromInput = document.getElementById('fromInput');
    const toInput = document.getElementById('toInput');
    const dayInput = document.getElementById('departureInput');

    if (searchButton) {
        loadMeta().then((meta) => {
            fillAirports(fromInput, meta.airports, 'Select departure airport');
            fillAirports(toInput, meta.airports, 'Select arrival airport');
            dayInput.innerHTML = '';
            meta.dates.forEach((date, i) => dayInput.add(new Option(i === 0 ? 'Today · ' + dayLabel(date) : dayLabel(date), date)));
        }).catch(() => {
            fromInput.innerHTML = toInput.innerHTML = '<option value="">Could not load airports</option>';
        });

        searchButton.addEventListener('click', (event) => {
            event.preventDefault();

            if (!fromInput.value || !toInput.value) {
                alert('Please choose both a departure and an arrival airport.');
                return;
            }

            if (fromInput.value === toInput.value) {
                alert('Departure and arrival airports cannot be the same.');
                return;
            }

            const query = new URLSearchParams({
                from: fromInput.value, to: toInput.value, date: dayInput.value,
                cabin: document.getElementById('cabinInput').value, pax: document.getElementById('paxInput').value
            });

            window.location.href = 'book.html?' + query.toString();
        });
    }


    const menuIds = ['explore-toggle', 'book-toggle', 'experience-toggle', 'privilegeclub-toggle'];

    document.addEventListener('click', (event) => {
        if (event.target.closest('header')) return;

        menuIds.forEach((id) => {
            const input = document.getElementById(id);
            if (input) input.checked = false;
        });
    });


    document.querySelectorAll('a[href="#"]').forEach((link) => {
        link.addEventListener('click', (event) => event.preventDefault());
    });
});
