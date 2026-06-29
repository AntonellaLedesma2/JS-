// Referencias principales del DOM.
const form = document.getElementById('personForm');
const personaList = document.getElementById('personaList');
const previewList = document.getElementById('previewList');
const previewHint = document.getElementById('previewHint');
const feedback = document.getElementById('feedback');
const tieneHijosSelect = document.getElementById('tieneHijos');
const hijosContainer = document.getElementById('hijosContainer');
const count = document.getElementById('count');
const lastDoc = document.getElementById('lastDoc');
const lastName = document.getElementById('lastName');

// Guardamos el listado persistente de personas en localStorage.
let personas = JSON.parse(localStorage.getItem('db_universal')) || [];

// Textos de validación para cada campo.
const mensajes = {
    nombre: 'Ingresá un nombre válido, solo letras y espacios.',
    apellido: 'Ingresá un apellido válido, solo letras y espacios.',
    edad: 'La edad debe ser un número entre 0 y 120.',
    nacimiento: 'La fecha de nacimiento no puede ser futura.',
    sexo: 'Seleccioná una opción.',
    documento: 'El documento debe tener entre 5 y 12 dígitos.',
    estadoCivil: 'Seleccioná el estado civil.',
    nacionalidad: 'Ingresá una nacionalidad válida.',
    telefono: 'Ingresá un teléfono válido.',
    mail: 'Ingresá un mail válido.',
    cantidadHijos: 'Indicá cuántos hijos tiene.'
};

// Se usan expresiones regulares simples para validar texto, documento, teléfono y mail.
const regex = {
    texto: /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü\s]{2,40}$/,
    documento: /^\d{5,12}$/,
    telefono: /^[0-9+\-\s]{7,15}$/,
    mail: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
};

// Este objeto nos permite mostrar la vista previa con nombres legibles.
const etiquetasPreview = {
    nombre: 'Nombre',
    apellido: 'Apellido',
    edad: 'Edad',
    nacimiento: 'Fecha de nacimiento',
    sexo: 'Sexo',
    documento: 'Documento',
    estadoCivil: 'Estado civil',
    nacionalidad: 'Nacionalidad',
    telefono: 'Teléfono',
    mail: 'Mail',
    tieneHijos: '¿Tiene hijos?',
    cantidadHijos: 'Cantidad de hijos'
};

// Se registran eventos para mantener la interfaz dinámica y sin recarga.
form.addEventListener('submit', guardarPersona);
form.addEventListener('input', manejarCambioFormulario);
form.addEventListener('change', manejarCambioFormulario);

// Se ejecuta una primera renderización para mostrar los datos ya guardados.
inicializarInterfaz();

function inicializarInterfaz() {
    actualizarVisibilidadHijos();
    renderizarVistaPrevia();
    renderizarListado();
    actualizarEstadisticas();
}

function manejarCambioFormulario(evento) {
    // Cuando cambia el selector de hijos, el campo cantidad se muestra u oculta.
    if (evento.target.name === 'tieneHijos') {
        actualizarVisibilidadHijos();
    }

    // Cada cambio valida solo el campo editado para dar feedback inmediato.
    validarCampo(evento.target.name);
    renderizarVistaPrevia();
}

function actualizarVisibilidadHijos() {
    const mostrarCampo = tieneHijosSelect.value === 'SI';
    hijosContainer.classList.toggle('hidden', !mostrarCampo);

    // Si la persona no tiene hijos, dejamos el valor en 0 para guardar un dato consistente.
    if (!mostrarCampo) {
        form.elements.cantidadHijos.value = '';
        limpiarError('cantidadHijos');
    }
}

function guardarPersona(evento) {
    evento.preventDefault();

    // Se juntan los datos usando tres formas distintas de lectura del formulario.
    const persona = obtenerDatosFormulario();

    // Si existe algún error, se detiene el guardado y se muestra el mensaje general.
    if (!validarFormulario(persona)) {
        mostrarFeedback('Hay campos incorrectos. Revisá los mensajes marcados.', 'error');
        return;
    }

    // Evitamos documentos duplicados para que el almacenamiento sea más confiable.
    const documentoRepetido = personas.some((item) => item.documento === persona.documento);
    if (documentoRepetido) {
        mostrarError('documento', 'Ya existe una persona guardada con ese documento.');
        mostrarFeedback('No se pudo guardar porque el documento ya existe.', 'error');
        return;
    }

    // El array se actualiza dinámicamente y luego se sincroniza con localStorage.
    personas.push(persona);
    localStorage.setItem('db_universal', JSON.stringify(personas));

    mostrarFeedback('Persona guardada correctamente en localStorage.', 'success');
    form.reset();
    actualizarVisibilidadHijos();
    limpiarErrores();
    renderizarVistaPrevia();
    renderizarListado();
    actualizarEstadisticas();
}

function obtenerDatosFormulario() {
    // 1) Lectura directa de inputs por referencia del DOM.
    const lecturaDirecta = {
        nombre: document.getElementById('nombre').value.trim(),
        apellido: document.getElementById('apellido').value.trim(),
        documento: document.getElementById('documento').value.trim(),
        telefono: document.getElementById('telefono').value.trim()
    };

    // 2) Lectura con form.elements usando el atributo name de cada campo.
    const lecturaPorElements = {
        edad: form.elements.edad.value.trim(),
        nacimiento: form.elements.nacimiento.value,
        sexo: form.elements.sexo.value,
        estadoCivil: form.elements.estadoCivil.value,
        nacionalidad: form.elements.nacionalidad.value.trim(),
        tieneHijos: form.elements.tieneHijos.value,
        cantidadHijos: form.elements.cantidadHijos.value.trim()
    };

    // 3) Lectura completa con FormData para convertir el formulario en un objeto.
    const lecturaFormData = Object.fromEntries(new FormData(form).entries());

    const persona = {
        ...lecturaFormData,
        ...lecturaDirecta,
        ...lecturaPorElements,
        mail: (lecturaFormData.mail || '').trim().toLowerCase()
    };

    // Se normalizan algunos datos antes de guardarlos.
    persona.edad = persona.edad === '' ? '' : Number(persona.edad);
    persona.cantidadHijos = persona.tieneHijos === 'SI'
        ? (persona.cantidadHijos === '' ? '' : Number(persona.cantidadHijos))
        : 0;
    persona.nombreCompleto = `${persona.nombre} ${persona.apellido}`.trim();

    return persona;
}

function validarFormulario(persona) {
    let formularioValido = true;

    Object.keys(etiquetasPreview).forEach((nombreCampo) => {
        const campoValido = validarCampo(nombreCampo, persona);
        if (!campoValido) {
            formularioValido = false;
        }
    });

    return formularioValido;
}

function validarCampo(nombreCampo, datos = obtenerDatosFormulario()) {
    const valor = datos[nombreCampo];
    let mensajeError = '';

    switch (nombreCampo) {
        case 'nombre':
        case 'apellido':
        case 'nacionalidad':
            if (!regex.texto.test(valor || '')) {
                mensajeError = mensajes[nombreCampo];
            }
            break;
        case 'edad':
            if (valor === '' || !Number.isInteger(Number(valor)) || Number(valor) < 0 || Number(valor) > 120) {
                mensajeError = mensajes.edad;
            }
            break;
        case 'nacimiento':
            if (!valor || new Date(valor) > new Date()) {
                mensajeError = mensajes.nacimiento;
            }
            break;
        case 'sexo':
        case 'estadoCivil':
            if (!valor) {
                mensajeError = mensajes[nombreCampo];
            }
            break;
        case 'documento':
            if (!regex.documento.test(valor || '')) {
                mensajeError = mensajes.documento;
            }
            break;
        case 'telefono':
            if (!regex.telefono.test(valor || '')) {
                mensajeError = mensajes.telefono;
            }
            break;
        case 'mail':
            if (!regex.mail.test(valor || '')) {
                mensajeError = mensajes.mail;
            }
            break;
        case 'cantidadHijos':
            if (datos.tieneHijos === 'SI' && (!Number.isInteger(Number(valor)) || Number(valor) < 1)) {
                mensajeError = mensajes.cantidadHijos;
            }
            break;
        default:
            break;
    }

    if (mensajeError) {
        mostrarError(nombreCampo, mensajeError);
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
    Object.keys(etiquetasPreview).forEach(limpiarError);
}

function mostrarFeedback(mensaje, tipo) {
    feedback.textContent = mensaje;
    feedback.className = `feedback-msg ${tipo}`;
}

function renderizarVistaPrevia() {
    const datos = obtenerDatosFormulario();

    // Solo se muestran los campos que ya tienen contenido para que la vista previa sea limpia.
    const camposConValor = Object.entries(datos).filter(([clave, valor]) => {
        if (clave === 'nombreCompleto') {
            return false;
        }

        if (clave === 'cantidadHijos') {
            return datos.tieneHijos === 'SI' && valor > 0;
        }

        if (clave === 'tieneHijos') {
            const hayOtroDato = Object.entries(datos).some(([otraClave, otroValor]) => {
                if (['tieneHijos', 'cantidadHijos', 'nombreCompleto'].includes(otraClave)) {
                    return false;
                }

                return otroValor !== '' && otroValor !== null && otroValor !== undefined;
            });

            return hayOtroDato;
        }

        return valor !== '' && valor !== null && valor !== undefined && !(typeof valor === 'number' && Number.isNaN(valor));
    });

    if (camposConValor.length === 0) {
        previewHint.textContent = 'Los datos que escribas en el formulario se muestran acá sin recargar la página.';
        previewList.innerHTML = '';
        return;
    }

    previewHint.textContent = 'Vista previa en tiempo real de lo que se va a guardar.';
    previewList.innerHTML = camposConValor.map(([clave, valor]) => `
        <li>
            <span class="preview-key">${etiquetasPreview[clave] || clave}</span>
            <span class="preview-value">${valor}</span>
        </li>
    `).join('');
}

function renderizarListado() {
    if (personas.length === 0) {
        personaList.innerHTML = `
            <li>
                <div class="persona-name">Sin registros</div>
                <div class="persona-meta">Todavía no hay personas almacenadas.</div>
            </li>
        `;
        return;
    }

    // Se muestra primero el registro más nuevo para que el usuario lo vea enseguida.
    personaList.innerHTML = [...personas].reverse().map((persona) => `
        <li>
            <div class="persona-name">${persona.nombreCompleto.toUpperCase()}</div>
            <div class="persona-meta">
                Documento: ${persona.documento}<br>
                Mail: ${persona.mail}<br>
                Teléfono: ${persona.telefono}<br>
                Hijos: ${persona.tieneHijos === 'SI' ? persona.cantidadHijos : 'No'}
            </div>
        </li>
    `).join('');
}

function actualizarEstadisticas() {
    count.textContent = personas.length;

    if (personas.length === 0) {
        lastDoc.textContent = '---';
        lastName.textContent = '---';
        return;
    }

    const ultimaPersona = personas[personas.length - 1];
    lastDoc.textContent = ultimaPersona.documento;
    lastName.textContent = ultimaPersona.nombreCompleto.toUpperCase();
}

// ===== TEMA CLARO / OSCURO =====
const themeToggle = document.getElementById('themeToggle');
const themeIcon = themeToggle.querySelector('.theme-icon');
const html = document.documentElement;

const temaGuardado = localStorage.getItem('tema_ej3') || 'dark';
aplicarTema(temaGuardado);

themeToggle.addEventListener('click', () => {
    const temaActual = html.getAttribute('data-theme');
    const nuevoTema = temaActual === 'dark' ? 'light' : 'dark';
    aplicarTema(nuevoTema);
    localStorage.setItem('tema_ej3', nuevoTema);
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
