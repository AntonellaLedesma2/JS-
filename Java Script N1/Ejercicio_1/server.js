const express = require('express');
const path = require('path');
const app = express();
const PORT = 3000;

// Servir archivos estáticos (HTML, CSS, JS)
app.use(express.static(path.join(__dirname, 'public')));

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
    console.log('===========================================');
    console.log(`[SYSTEM]: RESPONSIVE MODULE ONLINE`);
    console.log(`[PORT]: ${PORT}`);
    console.log(`[METHODS]: FORMDATA | ELEMENTS | QUERY`);
    console.log('===========================================');
});