//Trading file
const express = require('express');
const router = express.Router();
const alpaca = require('../alpaca');

router.get('/account', async (req, res) => {
    try {
        const account = await alpaca.trading.account.getAccount();
        res.json(account);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.post('/orders', async (req, res) => {
    try {
        const {symbol, quantity, tradeAction } = req.body;
        const order = await alpaca.trading.orders.market({
              symbol : symbol,
              qty: quantity, 
              side: tradeAction, 
              type: 'market',
              time_in_force: 'day' });
        res.json(order);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.get('/positions', async (req, res) => {
    try {
        const positions = await alpaca.trading.positions.getAllOpenPositions();
        res.json(positions);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.get('/portfolio', async (req, res) => {
    try {
        const [account, positions] = await Promise.all([
            alpaca.trading.account.getAccount(),
            alpaca.trading.positions.getAllOpenPositions()
        ]);
        res.json({
            cash: account.cash,
            equity: account.equity,
            buying_power: account.buying_power,
            positions: positions
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.get('/order-history', async (req, res) => {
    try {
        const order_history = await alpaca.trading.orders.getAllOrders({ status: 'all', limit: 50 });
        res.json(order_history);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;