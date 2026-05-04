// public/script.js

// 1. Declaramos el array globalmente
let db_inventario = [];

const form = document.getElementById('inventoryForm');
const inventoryList = document.getElementById('inventoryList');
const feedback = document.getElementById('feedback');

form.addEventListener('submit', (e) => {
    e.preventDefault();

    // 2. Capturamos los datos
    const fd = new FormData(form);
    const nuevoItem = Object.fromEntries(fd.entries());

    // Convertimos a números para cálculos
    nuevoItem.precio = parseFloat(nuevoItem.precio);
    nuevoItem.stock = parseInt(nuevoItem.stock);

    // 3. Validación extra
    if (nuevoItem.precio <= 0 || nuevoItem.stock < 0) {
        showFeedback("ERROR: VALORES INVÁLIDOS", "error");
        return;
    }

    // 4. Guardar en el array (usando push/unshift alternado como pidió el proyecto)
    if (db_inventario.length % 2 === 0) {
        db_inventario.push(nuevoItem);
    } else {
        db_inventario.unshift(nuevoItem);
    }

    // 5. Feedback y actualizar pantalla
    showFeedback("SISTEMA ACTUALIZADO", "success");
    form.reset();
    updateUI();
});

function updateUI() {
    // Limpiamos y redibujamos la lista desde el array
    inventoryList.innerHTML = "";

    db_inventario.forEach((item) => {
        const li = document.createElement('li');
        li.innerHTML = `
            <span style="color:var(--neon-purple)">></span> 
            <b>${item.producto.toUpperCase()}</b> | 
            ${item.deporte} | 
            STOCK: ${item.stock} | 
            <span style="color:var(--neon-cyan)">$${item.precio}</span>
        `;
        inventoryList.appendChild(li);
    });

    // Actualizar contadores superiores
    document.getElementById('itemCount').textContent = db_inventario.length;
    
    const total = db_inventario.reduce((acc, cur) => acc + (cur.precio * cur.stock), 0);
    document.getElementById('totalVal').textContent = `$${total.toLocaleString()}`;
    document.getElementById('status').textContent = "ONLINE";
}

function showFeedback(msg, type) {
    feedback.textContent = msg;
    feedback.style.color = type === "success" ? "#00f2ea" : "#ff00ff";
    setTimeout(() => feedback.textContent = "", 3000);
}