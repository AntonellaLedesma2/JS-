const form = document.getElementById('personForm');
const personaList = document.getElementById('personaList');
const tieneHijosSelect = document.getElementById('tieneHijos');
const hijosContainer = document.getElementById('hijosContainer');

// Base de datos persistente
let personas = JSON.parse(localStorage.getItem('db_universal')) || [];

// Lógica de campo condicional
tieneHijosSelect.addEventListener('change', (e) => {
    hijosContainer.style.display = e.target.value === 'SI' ? 'block' : 'none';
});

form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const fd = new FormData(form);
    const data = Object.fromEntries(fd.entries());

    // Validaciones básicas
    if (data.documento.length < 5) {
        alert("DOCUMENTO INVÁLIDO");
        return;
    }

    // Guardado
    personas.push(data);
    localStorage.setItem('db_universal', JSON.stringify(personas));

    updateUI();
    form.reset();
    hijosContainer.style.display = 'none';
});

function updateUI() {
    personaList.innerHTML = personas.map(p => `
        <li>
            <span style="color:var(--neon-cyan)">></span> ${p.nombre.toUpperCase()} ${p.apellido.toUpperCase()} 
            <div style="font-size:0.7rem; color:#555; margin-left: 15px;">
                DNI: ${p.documento} | ${p.estadoCivil} | ${p.mail}
            </div>
        </li>
    `).reverse().join('');

    document.getElementById('count').textContent = personas.length;
    if(personas.length > 0) {
        document.getElementById('lastDoc').textContent = personas[personas.length - 1].documento;
    }
}

updateUI();