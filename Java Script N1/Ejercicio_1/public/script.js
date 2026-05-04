const form = document.getElementById('jsForm');
const logList = document.getElementById('logList');
let counter = 0;

form.addEventListener('submit', (e) => {
    e.preventDefault();
    counter++;

    const method = document.getElementById('readMethod').value;
    let finalData = {};

    // --- LAS 3 FORMAS DE LECTURA SOLICITADAS ---
    if (method === 'FORMDATA') {
        const fd = new FormData(form);
        finalData = Object.fromEntries(fd.entries());
    } 
    else if (method === 'ELEMENTS') {
        finalData = {
            userName: form.elements['userName'].value,
            userLastName: form.elements['userLastName'].value,
            userMail: form.elements['userMail'].value,
            userBio: form.elements['userBio'].value
        };
    } 
    else if (method === 'QUERY') {
        finalData = {
            userName: document.querySelector('#userName').value,
            userLastName: document.querySelector('#userLastName').value,
            userMail: document.querySelector('#userMail').value,
            userBio: document.querySelector('#userBio').value
        };
    }

    // Actualizar Estadísticas
    document.getElementById('readCount').textContent = counter;
    document.getElementById('methodUsed').textContent = method;

    // Crear entrada en la lista
    const li = document.createElement('li');
    li.innerHTML = `
        <span style="color:var(--neon-cyan)">></span> 
        ${finalData.userName.toUpperCase()} ${finalData.userLastName.toUpperCase()} 
        <span style="color:#555; font-size:0.8rem;">[${finalData.userMail}]</span>
    `;
    
    logList.prepend(li);
    form.reset();
});