const express = require('express'); 
const cors = require('cors');
// read .env and loads values into process.env after process.env.APCA_API_KEY_ID holds your key as a string.
require('dotenv').config();

// Imports a library (the alpaca sdk already installed)
const {Alpaca} = require('@alpacahq/alpaca-trade-api');
const alpaca = new Alpaca({
    keyId: process.env.APCA_API_KEY_ID,
    secret: process.env.APCA_API_SECRET_KEY,
    paper: true, 
  
});
const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Basic test route
app.get('/api/health', (req, res) => {
    res.json({ status: 'Trading server is up and running!' });
});


// async function flags it as something that take time without freezing the entire server while waiting
app.get('/api/account', async(req, res) => {
    try {
        const account = await alpaca.trading.account.getAccount();
        res.json(account);
 } // pauses function till it gives back result
    catch (err){
        res.status(500).json({error: err.message});
    }
});
app.post('/api/orders', async(req,res) =>{
    try{
    const{ symbol, qty, side } = req.body;
    const order = await alpaca.trading.orders.market({symbol, qty, side, type: 'market', time_in_force: 'day'});
    res.json(order);
}
    catch(err){
        res.status(500).json({error: err.message});
    }
});
app.get('/api/positions', async(req,res) =>{
    try{
        const positions = await alpaca.trading.positions.getAllOpenPositions();
        res.json(positions);
    }
    catch(err){
        res.status(500).json({error: err.message});
    }
});
app.get('/api/portfolio', async(req, res)=> {
    try{
        const [account, positions] = await Promise.all([
            alpaca.trading.account.getAccount(),
            alpaca.trading.positions.getAllOpenPositions()
        ]);
    
    const portfolio = {
        cash: account.cash,
        equity: account.equity,
        buying_power: account.buying_power,
        positions: positions
    };
    res.json(portfolio);
}  

    catch(err){
        res.status(500).json({error: err.message})
    }

});
// Dynamic quote route: fetches live market data for any symbol passed in the URL
app.get('/api/quote/:symbol', async(req, res) => {
    try{
        const {symbol} = req.params;
        const price = await alpaca.marketData.getLatestPrice(symbol.toUpperCase());

        res.json({
            symbol: symbol.toUpperCase(),
            price: price
    });

    }
    catch (err){
        res.status(500).json({error: err.message});
    }
});
app.get('/api/order-history', async(req, res) => {
    try{
        const order_history = await alpaca.trading.orders.getAllOrders({status: 'all', limit: 50});
        res.json(order_history);
    }
    catch (err){
        res.status(500).json({error: err.message});
    } 
});
app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});


// HTTp status codes 200 — OK, success (default, don't need to type it)
//400 — Bad Request (the client sent something wrong, like an invalid stock symbol)
//404 — Not Found
//500 — Internal Server Error (something broke on your server's end, like Alpaca rejecting your keys) 
//res is the response object — it's how your server talks back to whoever made the request