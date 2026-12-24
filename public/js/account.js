const message = document.getElementById('message');
const accountBox = document.getElementById('accountBox');
const userName = document.getElementById('userName');
const userEmail = document.getElementById('userEmail');
const updateForm = document.getElementById('updateForm');
const deleteForm = document.getElementById('deleteForm');

const userId = new URLSearchParams(window.location.search).get('id');


const loadUser = async () => {
    if (!userId) {
        showMessage(message, 'Please log in first.', true);
        return;
    }

    try {
        const user = await api(`/api/users/${userId}`);

        userName.textContent = user.name;
        userEmail.textContent = user.email;
        updateForm.elements['name'].value = user.name;

        accountBox.classList.remove('hidden');

    } catch (error) {
        showMessage(message, error.message, true);
    }
};


updateForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const data = Object.fromEntries(new FormData(updateForm));

    if (!data.newPassword) delete data.newPassword;

    try {
        await api(`/api/users/${userId}`, 'PATCH', data);

        updateForm.elements['currentPassword'].value = '';
        updateForm.elements['newPassword'].value = '';

        await loadUser();
        showMessage(message, 'Your details were updated.');

    } catch (error) {
        showMessage(message, error.message, true);
    }
});


deleteForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    if (!confirm('Delete your account? This cannot be undone.')) return;

    const data = Object.fromEntries(new FormData(deleteForm));

    try {
        await api(`/api/users/${userId}`, 'DELETE', data);
        window.location.href = 'index.html';

    } catch (error) {
        showMessage(message, error.message, true);
    }
});


loadUser();

const logoutButton = makeElement('button', 'underline text-red-900 mt-6', 'Log out');
logoutButton.addEventListener('click', async () => {
    await api('/api/users/logout', 'POST');
    window.location.href = 'login.html';
});
accountBox.appendChild(logoutButton);
