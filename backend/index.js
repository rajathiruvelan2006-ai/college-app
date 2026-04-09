const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
const cors = require('cors');
const apiRoutes = require('./routes/api');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Mount the API Router
app.use('/api', apiRoutes);

// Global Error Catcher for malformed JSON or rogue server errors
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Internal Server Error', details: err.message });
});

const PORT = 5000;
app.listen(PORT, () => console.log(`🚀 Backend locked and loaded on port ${PORT}`));