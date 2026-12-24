const loginForm = document.getElementById('loginForm');
const message = document.getElementById('message');

loginForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const data = Object.fromEntries(new FormData(loginForm));

    try {
        const user = await api('/api/users/login', 'POST', data);

        window.location.href = user.role === 'admin' ? 'admin.html' : 'account.html?id=' + user._id;

    } catch (error) {
        showMessage(message, error.message, true);
    }
});
