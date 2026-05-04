const express = require('express');
const path = require('path');
const app = express();
const PORT = 3001; // Usamos el 3001 para no chocar con el Proyecto 1 si decides abrirlos a la vez

// Servir archivos estáticos desde la carpeta 'public'
app.use(express.static(path.join(__dirname, 'public')));

// Ruta principal
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
    console.log('===========================================');
    console.log(`[DATABASE SYSTEM]: ONLINE`);
    console.log(`[URL]: http://localhost:${PORT}`);
    console.log(`[STATUS]: WAITING FOR INVENTORY DATA...`);
    console.log('===========================================');
});