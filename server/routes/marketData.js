//marketData file
const express = require('express');
const router = express.Router();
const alpaca = require('../alpaca');

router.get('/quote/:symbol', async (req, res) => {
    try {
        const { symbol } = req.params;
        const price = await alpaca.marketData.getLatestPrice(symbol.toUpperCase());
        res.json({ symbol: symbol.toUpperCase(), price });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;