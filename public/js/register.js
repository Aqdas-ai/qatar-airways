const registerForm = document.getElementById('registerForm');
const message = document.getElementById('message');

registerForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const data = Object.fromEntries(new FormData(registerForm));

    try {
        await api('/api/users', 'POST', data);

        showMessage(message, 'Account created! Redirecting to login...');
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 1000);

    } catch (error) {
        showMessage(message, error.message, true);
    }
});
