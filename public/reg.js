document.addEventListener('DOMContentLoaded', () => {
    const registrationForm = document.getElementById('registrationForm');
    const passwordInput = document.getElementById('password');
    const confirmPasswordInput = document.getElementById('confirmPassword');
    const emailInput = document.getElementById('email');

    registrationForm.addEventListener('submit', (event) => {
        let hasError = false;

        if (emailInput.value.indexOf('@') === -1) {
            alert('Введите корректный адрес электронной почты');
            hasError = true;
        }

        if (passwordInput.value !== confirmPasswordInput.value) {
            alert('Пароли не совпадают');
            hasError = true;
        }

        if (passwordInput.value.length < 6) {
            alert('Слишком короткий пароль. Необходим пароль от 6 символов.');
            hasError = true;
        }

        if (hasError) {
            event.preventDefault();
        }
    });
});