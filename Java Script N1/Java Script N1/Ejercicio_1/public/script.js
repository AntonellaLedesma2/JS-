// Referencias principales de la interfaz.
const form = document.getElementById('jsForm');
const logList = document.getElementById('logList');
const previewList = document.getElementById('previewList');
const previewHint = document.getElementById('previewHint');
const feedback = document.getElementById('feedback');
const readCount = document.getElementById('readCount');
const methodUsed = document.getElementById('methodUsed');
const lastUser = document.getElementById('lastUser');

// Array en memoria para mostrar las altas sin recargar la página.
const registros = [];

// Expresiones regulares simples para validar datos básicos.
const regex = {
    texto: /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü\s]{2,30}$/,
    mail: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
};

// Eventos del formulario.
form.addEventListener('submit', guardarRegistro);
form.addEventListener('input', manejarCambio);
form.addEventListener('change', manejarCambio);

// Primera renderización para mostrar el panel vacío.
renderizarVistaPrevia();
renderizarListado();
actualizarEstadisticas();

function manejarCambio(evento) {
    // Valida en tiempo real el campo editado.
    validarCampo(evento.target.name);
    renderizarVistaPrevia();
}

function guardarRegistro(evento) {
    evento.preventDefault();

    // Según la opción elegida, se lee el formulario de una manera distinta.
    const metodo = document.getElementById('readMethod').value;
    const finalData = obtenerDatosSegunMetodo(metodo);

    if (!validarFormulario(finalData)) {
        mostrarFeedback('Hay campos inválidos. Revisá los mensajes marcados.', 'error');
        return;
    }

    // Se agrega el registro al array y se conserva qué método fue usado.
    registros.unshift({
        ...finalData,
        metodo
    });

    mostrarFeedback(`Registro guardado con ${metodo}.`, 'success');
    form.reset();
    limpiarErrores();
    renderizarVistaPrevia();
    renderizarListado();
    actualizarEstadisticas();
}

function obtenerDatosSegunMetodo(metodo) {
    if (metodo === 'FORMDATA') {
        return leerConFormData();
    }

    if (metodo === 'ELEMENTS') {
        return leerConElements();
    }

    return leerConQuerySelector();
}

// Primera forma: usar FormData para convertir el formulario en un objeto.
function leerConFormData() {
    const fd = new FormData(form);
    return normalizarDatos(Object.fromEntries(fd.entries()));
}

// Segunda forma: acceder a los campos con form.elements y el atributo name.
function leerConElements() {
    return normalizarDatos({
        userName: form.elements.userName.value,
        userLastName: form.elements.userLastName.value,
        userMail: form.elements.userMail.value,
        userBio: form.elements.userBio.value
    });
}

// Tercera forma: leer cada input individual con querySelector.
function leerConQuerySelector() {
    return normalizarDatos({
        userName: document.querySelector('#userName').value,
        userLastName: document.querySelector('#userLastName').value,
        userMail: document.querySelector('#userMail').value,
        userBio: document.querySelector('#userBio').value
    });
}

function normalizarDatos(datos) {
    return {
        userName: (datos.userName || '').trim(),
        userLastName: (datos.userLastName || '').trim(),
        userMail: (datos.userMail || '').trim().toLowerCase(),
        userBio: (datos.userBio || '').trim()
    };
}

function validarFormulario(datos) {
    const campos = ['userName', 'userLastName', 'userMail'];
    let valido = true;

    campos.forEach((campo) => {
        if (!validarCampo(campo, datos)) {
            valido = false;
        }
    });

    return valido;
}

function validarCampo(nombreCampo, datos = normalizarDatos({
    userName: document.getElementById('userName').value,
    userLastName: document.getElementById('userLastName').value,
    userMail: document.getElementById('userMail').value,
    userBio: document.getElementById('userBio').value
})) {
    let mensaje = '';
    const valor = datos[nombreCampo];

    if (!nombreCampo) {
        return true;
    }

    switch (nombreCampo) {
        case 'userName':
        case 'userLastName':
            if (!regex.texto.test(valor || '')) {
                mensaje = 'Ingresá solo letras y espacios.';
            }
            break;
        case 'userMail':
            if (!regex.mail.test(valor || '')) {
                mensaje = 'Ingresá un correo válido.';
            }
            break;
        default:
            break;
    }

    if (mensaje) {
        mostrarError(nombreCampo, mensaje);
        return false;
    }

    limpiarError(nombreCampo);
    return true;
}

function mostrarError(nombreCampo, mensaje) {
    const error = document.querySelector(`[data-error-for="${nombreCampo}"]`);
    const campo = form.elements[nombreCampo];

    if (error) {
        error.textContent = mensaje;
    }

    if (campo) {
        campo.classList.add('invalid');
    }
}

function limpiarError(nombreCampo) {
    const error = document.querySelector(`[data-error-for="${nombreCampo}"]`);
    const campo = form.elements[nombreCampo];

    if (error) {
        error.textContent = '';
    }

    if (campo) {
        campo.classList.remove('invalid');
    }
}

function limpiarErrores() {
    ['userName', 'userLastName', 'userMail', 'userBio'].forEach(limpiarError);
}

function mostrarFeedback(mensaje, tipo) {
    feedback.textContent = mensaje;
    feedback.className = `feedback-msg ${tipo}`;
}

function renderizarVistaPrevia() {
    const datos = normalizarDatos({
        userName: document.getElementById('userName').value,
        userLastName: document.getElementById('userLastName').value,
        userMail: document.getElementById('userMail').value,
        userBio: document.getElementById('userBio').value
    });

    const campos = [
        ['Nombre', datos.userName],
        ['Apellido', datos.userLastName],
        ['Correo', datos.userMail],
        ['Ocupación / hobby', datos.userBio],
        ['Método elegido', document.getElementById('readMethod').value]
    ].filter(([, valor]) => valor);

    if (campos.length === 0) {
        previewHint.textContent = 'Los datos escritos se muestran al instante para demostrar que la página es dinámica.';
        previewList.innerHTML = '';
        return;
    }

    previewHint.textContent = 'Vista previa del registro antes de guardarlo.';
    previewList.innerHTML = campos.map(([clave, valor]) => `
        <li>
            <span class="preview-key">${clave}</span>
            <span class="preview-value">${valor}</span>
        </li>
    `).join('');
}

function renderizarListado() {
    if (registros.length === 0) {
        logList.innerHTML = `
            <li>
                <div class="entry-title">Sin registros</div>
                <div class="entry-meta">Todavía no se cargó ningún usuario.</div>
            </li>
        `;
        return;
    }

    logList.innerHTML = registros.map((registro) => `
        <li>
            <div class="entry-title">${registro.userName.toUpperCase()} ${registro.userLastName.toUpperCase()}</div>
            <div class="entry-meta">
                Correo: ${registro.userMail}<br>
                Ocupación / hobby: ${registro.userBio || 'No informado'}<br>
                Método usado: ${registro.metodo}
            </div>
        </li>
    `).join('');
}

function actualizarEstadisticas() {
    readCount.textContent = registros.length;

    if (registros.length === 0) {
        methodUsed.textContent = '---';
        lastUser.textContent = '---';
        return;
    }

    methodUsed.textContent = registros[0].metodo;
    lastUser.textContent = `${registros[0].userName} ${registros[0].userLastName}`.toUpperCase();
}

// ===== TEMA CLARO / OSCURO =====
const themeToggle = document.getElementById('themeToggle');
const themeIcon = themeToggle.querySelector('.theme-icon');
const html = document.documentElement;

// Recupera el tema guardado o usa oscuro por defecto.
const temaGuardado = localStorage.getItem('tema_ej1') || 'dark';
aplicarTema(temaGuardado);

themeToggle.addEventListener('click', () => {
    const temaActual = html.getAttribute('data-theme');
    const nuevoTema = temaActual === 'dark' ? 'light' : 'dark';
    aplicarTema(nuevoTema);
    localStorage.setItem('tema_ej1', nuevoTema);
});

function aplicarTema(tema) {
    html.setAttribute('data-theme', tema);
    themeIcon.textContent = tema === 'dark' ? '☀️' : '🌙';
}

// ===== SCROLL TO TOP =====
const scrollTopBtn = document.getElementById('scrollTop');

window.addEventListener('scroll', () => {
    if (window.scrollY > 300) {
        scrollTopBtn.classList.add('visible');
    } else {
        scrollTopBtn.classList.remove('visible');
    }
});

scrollTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
});
