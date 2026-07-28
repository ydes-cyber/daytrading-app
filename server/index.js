const express = require('express');
const cors = require('cors');
require('dotenv').config();

const marketDataRoutes = require('./routes/marketData');
const tradingRoutes = require('./routes/trading');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
    res.json({ status: 'Trading server is up and running!' });
});

app.use('/api', marketDataRoutes);
app.use('/api', tradingRoutes);

app.listen(PORT, () => {
    console.log(`Server listening on http://localhost:${PORT}`);
});

// HTTp status codes 200 — OK, success (default, don't need to type it)
//400 — Bad Request (the client sent something wrong, like an invalid stock symbol)
//404 — Not Found
//500 — Internal Server Error (something broke on your server's end, like Alpaca rejecting your keys) 
//res is the response object — it's how your server talks back to whoever made the request