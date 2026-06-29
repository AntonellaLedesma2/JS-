// Array principal del inventario.
let db_inventario = [];

// Referencias del DOM.
const form = document.getElementById('inventoryForm');
const inventoryList = document.getElementById('inventoryList');
const previewList = document.getElementById('previewList');
const previewHint = document.getElementById('previewHint');
const feedback = document.getElementById('feedback');
const itemCount = document.getElementById('itemCount');
const totalVal = document.getElementById('totalVal');
const statusText = document.getElementById('status');
const storageMethod = document.getElementById('storageMethod');

// Lista de métodos para cumplir la consigna de guardar con distintas formas en el array.
const metodosArray = ['push', 'unshift', 'splice'];

// Expresiones regulares básicas para texto simple.
const regex = {
    texto: /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü0-9\s]{2,40}$/
};

form.addEventListener('submit', guardarItem);
form.addEventListener('input', manejarCambio);
form.addEventListener('change', manejarCambio);

renderizarVistaPrevia();
actualizarUI();

function manejarCambio(evento) {
    validarCampo(evento.target.name);
    renderizarVistaPrevia();
}

function guardarItem(evento) {
    evento.preventDefault();

    // Se lee el formulario con FormData y luego se normalizan tipos numéricos.
    const nuevoItem = obtenerDatosFormulario();

    if (!validarFormulario(nuevoItem)) {
        mostrarFeedback('Hay campos inválidos. Revisá los mensajes marcados.', 'error');
        return;
    }

    // Se alterna el método de guardado para demostrar distintas formas de almacenar en el array.
    const metodoElegido = metodosArray[db_inventario.length % metodosArray.length];
    guardarEnArray(nuevoItem, metodoElegido);

    mostrarFeedback(`Producto guardado con ${metodoElegido}().`, 'success');
    form.reset();
    limpiarErrores();
    renderizarVistaPrevia();
    actualizarUI(metodoElegido);
}

function obtenerDatosFormulario() {
    const fd = new FormData(form);
    const item = Object.fromEntries(fd.entries());

    return {
        ...item,
        producto: (item.producto || '').trim(),
        deporte: (item.deporte || '').trim(),
        marca: (item.marca || '').trim(),
        herramienta: (item.herramienta || '').trim(),
        precio: item.precio === '' ? '' : parseFloat(item.precio),
        stock: item.stock === '' ? '' : parseInt(item.stock),
        fecha: item.fecha || '',
        estado: (item.estado || '').trim()
    };
}

function guardarEnArray(item, metodo) {
    // push agrega al final, unshift al principio y splice inserta en el medio.
    if (metodo === 'push') {
        db_inventario.push(item);
        return;
    }

    if (metodo === 'unshift') {
        db_inventario.unshift(item);
        return;
    }

    const posicionMedia = Math.floor(db_inventario.length / 2);
    db_inventario.splice(posicionMedia, 0, item);
}

function validarFormulario(item) {
    const campos = ['producto', 'deporte', 'marca', 'herramienta', 'precio', 'stock', 'fecha', 'estado'];
    let valido = true;

    campos.forEach((campo) => {
        if (!validarCampo(campo, item)) {
            valido = false;
        }
    });

    return valido;
}

function validarCampo(nombreCampo, item = obtenerDatosFormulario()) {
    if (!nombreCampo) {
        return true;
    }

    const valor = item[nombreCampo];
    let mensaje = '';

    switch (nombreCampo) {
        case 'producto':
        case 'marca':
        case 'herramienta':
            if (!regex.texto.test(valor || '')) {
                mensaje = 'Ingresá un texto válido.';
            }
            break;
        case 'deporte':
        case 'estado':
            if (!valor) {
                mensaje = 'Seleccioná una opción.';
            }
            break;
        case 'precio':
            if (valor === '' || Number(valor) <= 0) {
                mensaje = 'El precio debe ser mayor a 0.';
            }
            break;
        case 'stock':
            if (valor === '' || !Number.isInteger(Number(valor)) || Number(valor) < 0) {
                mensaje = 'La cantidad debe ser 0 o más.';
            }
            break;
        case 'fecha':
            if (!valor) {
                mensaje = 'Ingresá una fecha.';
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
    ['producto', 'deporte', 'marca', 'herramienta', 'precio', 'stock', 'fecha', 'estado'].forEach(limpiarError);
}

function actualizarUI(ultimoMetodo = '---') {
    renderizarListado();

    itemCount.textContent = db_inventario.length;

    const total = db_inventario.reduce((acc, cur) => acc + (cur.precio * cur.stock), 0);
    totalVal.textContent = `$${total.toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    statusText.textContent = db_inventario.length > 0 ? 'ONLINE' : 'IDLE';
    storageMethod.textContent = ultimoMetodo.toUpperCase();
}

function renderizarListado() {
    if (db_inventario.length === 0) {
        inventoryList.innerHTML = `
            <li>
                <div class="item-title">Sin productos</div>
                <div class="item-meta">Todavía no hay elementos guardados en el array.</div>
            </li>
        `;
        return;
    }

    inventoryList.innerHTML = db_inventario.map((item, index) => `
        <li>
            <div class="item-title">${item.producto.toUpperCase()} - ${item.marca.toUpperCase()}</div>
            <div class="item-meta">
                Deporte: ${item.deporte}<br>
                Herramienta: ${item.herramienta}<br>
                Precio: $${item.precio}<br>
                Stock: ${item.stock}<br>
                Estado: ${item.estado}<br>
                Posición actual en el array: ${index}
            </div>
        </li>
    `).join('');
}

function renderizarVistaPrevia() {
    const item = obtenerDatosFormulario();

    const campos = [
        ['Producto', item.producto],
        ['Deporte', item.deporte],
        ['Marca', item.marca],
        ['Herramienta', item.herramienta],
        ['Precio', item.precio !== '' ? `$${item.precio}` : ''],
        ['Cantidad', item.stock],
        ['Fecha', item.fecha],
        ['Estado', item.estado]
    ].filter(([, valor]) => valor !== '' && valor !== null && valor !== undefined);

    if (campos.length === 0) {
        previewHint.textContent = 'Los datos del producto se muestran al lado del formulario sin recargar la página.';
        previewList.innerHTML = '';
        return;
    }

    previewHint.textContent = 'Vista previa del producto antes de guardarlo.';
    previewList.innerHTML = campos.map(([clave, valor]) => `
        <li>
            <span class="preview-key">${clave}</span>
            <span class="preview-value">${valor}</span>
        </li>
    `).join('');
}

function mostrarFeedback(msg, type) {
    feedback.textContent = msg;
    feedback.className = `feedback-msg ${type}`;
}

// ===== TEMA CLARO / OSCURO =====
const themeToggle = document.getElementById('themeToggle');
const themeIcon = themeToggle.querySelector('.theme-icon');
const html = document.documentElement;

const temaGuardado = localStorage.getItem('tema_ej2') || 'dark';
aplicarTema(temaGuardado);

themeToggle.addEventListener('click', () => {
    const temaActual = html.getAttribute('data-theme');
    const nuevoTema = temaActual === 'dark' ? 'light' : 'dark';
    aplicarTema(nuevoTema);
    localStorage.setItem('tema_ej2', nuevoTema);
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
