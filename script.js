const form = document.querySelector('#formulario');
const feedback = document.querySelector('#retorno-formulario');
const birthDateInput = document.querySelector('#nascimento');
const cpfInput = document.querySelector('#cpf');
const phoneInput = document.querySelector('#telefone');

function formatBirthDate(value) {
    const digits = value.replace(/\D/g, '').slice(0, 8);

    if (digits.length <= 2) {
        return digits;
    }

    if (digits.length <= 4) {
        return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    }

    return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

function formatCpf(value) {
    const digits = value.replace(/\D/g, '').slice(0, 11);

    return digits
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
}

function formatPhone(value) {
    const digits = value.replace(/\D/g, '').slice(0, 11);

    if (digits.length <= 2) {
        return digits ? `(${digits}` : '';
    }

    const areaCode = digits.slice(0, 2);
    const number = digits.slice(2);
    const splitAt = digits.length > 10 ? 5 : 4;
    const firstPart = number.slice(0, splitAt);
    const secondPart = number.slice(splitAt, splitAt + 4);

    return `(${areaCode}) ${firstPart}${secondPart ? `-${secondPart}` : ''}`;
}

function isValidCpf(value) {
    const cpf = value.replace(/\D/g, '');

    if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) {
        return false;
    }

    const calculateDigit = (length) => {
        let total = 0;

        for (let index = 0; index < length; index += 1) {
            total += Number(cpf[index]) * (length + 1 - index);
        }

        const remainder = (total * 10) % 11;
        return remainder === 10 ? 0 : remainder;
    };

    return calculateDigit(9) === Number(cpf[9])
        && calculateDigit(10) === Number(cpf[10]);
}

function isValidBirthDate(value) {
    const match = value.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);

    if (!match) {
        return false;
    }

    const [, dayText, monthText, yearText] = match;
    const day = Number(dayText);
    const month = Number(monthText);
    const year = Number(yearText);
    const date = new Date(year, month - 1, day);
    const today = new Date();
    today.setHours(23, 59, 59, 999);

    return date.getFullYear() === year
        && date.getMonth() === month - 1
        && date.getDate() === day
        && date <= today;
}

function setError(field, message) {
    const error = document.querySelector(`#erro-${field.id}`);
    const hasError = Boolean(message);

    field.classList.toggle('input-erro', hasError);
    field.setAttribute('aria-invalid', String(hasError));

    if (error) {
        error.textContent = message;
        if (hasError) {
            field.setAttribute('aria-describedby', error.id);
        } else {
            field.removeAttribute('aria-describedby');
        }
    }
}

function validateField(field) {
    let message = '';

    switch (field.id) {
        case 'nome':
            if (field.value.trim().length < 3) {
                message = 'Informe seu nome completo.';
            }
            break;
        case 'nascimento':
            if (!isValidBirthDate(field.value.trim())) {
                message = 'Insira uma data válida no formato DD/MM/AAAA.';
            }
            break;
        case 'cpf':
            if (!isValidCpf(field.value)) {
                message = 'Insira um CPF válido.';
            }
            break;
        case 'sexo':
            if (!field.value) {
                message = 'Selecione uma opção.';
            }
            break;
        case 'email':
            {
                const email = field.value.trim();
                const domain = email.split('@')[1] || '';
                const domainParts = domain.split('.');
                const hasNumericOnlyPart = domainParts.some((part) => /^\d+$/.test(part));

                if (!email || field.validity.typeMismatch
                    || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)
                    || hasNumericOnlyPart) {
                    message = 'Insira um e-mail válido.';
                }
            }
            break;
        case 'senha':
            if (field.value.length < 8 || !/[A-Za-zÀ-ÿ]/.test(field.value) || !/\d/.test(field.value)) {
                message = 'Use pelo menos 8 caracteres, incluindo uma letra e um número.';
            }
            break;
        case 'telefone': {
            const length = field.value.replace(/\D/g, '').length;
            if (length !== 10 && length !== 11) {
                message = 'Insira um telefone com DDD válido.';
            }
            break;
        }
        case 'termos':
            if (!field.checked) {
                message = 'É necessário aceitar os termos para continuar.';
                field.classList.toggle('input-erro', Boolean(message));
                field.setAttribute('aria-invalid', String(Boolean(message)));
                document.querySelector('#erro-termos').textContent = message;
                if (message) {
                    field.setAttribute('aria-describedby', 'erro-termos');
                }
                return !message;
            }
            field.classList.remove('input-erro');
            field.setAttribute('aria-invalid', 'false');
            field.removeAttribute('aria-describedby');
            document.querySelector('#erro-termos').textContent = '';
            return true;
        default:
            break;
    }

    setError(field, message);
    return !message;
}

birthDateInput.addEventListener('input', () => {
    birthDateInput.value = formatBirthDate(birthDateInput.value);
    if (birthDateInput.dataset.touched === 'true') {
        validateField(birthDateInput);
    }
});

cpfInput.addEventListener('input', () => {
    cpfInput.value = formatCpf(cpfInput.value);
    if (cpfInput.dataset.touched === 'true') {
        validateField(cpfInput);
    }
});

phoneInput.addEventListener('input', () => {
    phoneInput.value = formatPhone(phoneInput.value);
    if (phoneInput.dataset.touched === 'true') {
        validateField(phoneInput);
    }
});

form.querySelectorAll('input, select').forEach((field) => {
    field.addEventListener('blur', () => {
        field.dataset.touched = 'true';
        validateField(field);
    });

    field.addEventListener('input', () => {
        feedback.textContent = '';
        feedback.classList.remove('erro-envio');
        if (field.dataset.touched === 'true') {
            validateField(field);
        }
    });

    field.addEventListener('change', () => {
        if (field.dataset.touched === 'true') {
            validateField(field);
        }
    });
});

form.addEventListener('submit', (event) => {
    event.preventDefault();
    feedback.textContent = '';

    const fields = Array.from(form.querySelectorAll('input, select'));
    const invalidFields = fields.filter((field) => !validateField(field));

    fields.forEach((field) => {
        field.dataset.touched = 'true';
    });

    if (invalidFields.length > 0) {
        invalidFields[0].focus();
        return;
    }

    feedback.textContent = 'Dados validados. O formulário está pronto para envio.';
});

form.querySelector('.cancelar').addEventListener('click', () => {
    form.reset();
    feedback.textContent = '';
    feedback.classList.remove('erro-envio');

    form.querySelectorAll('input, select').forEach((field) => {
        field.dataset.touched = 'false';
        field.classList.remove('input-erro');
        field.removeAttribute('aria-invalid');
        field.removeAttribute('aria-describedby');
    });

    form.querySelectorAll('.erro').forEach((error) => {
        error.textContent = '';
    });
});
