const express = require('express');
const path = require('path');
const app = express();
const PORT = 3002;

app.use(express.static(path.join(__dirname, 'public')));

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
    console.log('===========================================');
    console.log(`[CORE SYSTEM]: PERSISTENCE MODULE ACTIVE`);
    console.log(`[STATION]: http://localhost:${PORT}`);
    console.log(`[MODE]: LOCAL_STORAGE_CONNECTED`);
    console.log('===========================================');
});