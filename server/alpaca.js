//Alpaca file
// This file will create and export the one shared alpaca client so every route file can use the same file instead of recreating it
const {Alpaca} = require('@alpacahq/alpaca-trade-api');
require("dotenv").config();

const alpaca = new Alpaca({
    keyId: process.env.APCA_API_KEY_ID,
    secret: process.env.APCA_API_SECRET_KEY,
    paper: true,  
});
module.exports  = alpaca;

