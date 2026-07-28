import { useEffect, useState } from 'react';
import axios from 'axios';

function App() {
  // React remembers data that changes over time
  const [serverStatus, setServerStatus] = useState('Connecting to backend...');
  const [account, setAccount] = useState(null); // null because it is empty 
  const [positions, setPositions] = useState([]);
  const [symbol, setSymbol] = useState('');// Stock ticker entered by the user
  const [quote, setQuote] = useState(null);
  const [quantity, setQuantity] = useState(1); // qty is the # of shares this # can be changed by user 
  const [tradeAction, setTradeAction] = useState('buy');
  const [orderHistory, setOrderHistory] = useState([]);
  // Runs when the component first loads
  useEffect(() => {
    // Check connection with backend server on Port 5000
    axios
      .get('http://localhost:5000/api/health')
      .then((res) => setServerStatus(res.data.status))
      .catch((err) =>setServerStatus('Backend server is offline!')
      );
    // Get account information
      refreshAccountData()

  }, []);
  const getQuote = () => {
    if (!symbol){
      return;
    }
    axios 
    // Taking the base url and sticking the letter that the user type (+symbol) to the end
     .get(`http://localhost:5000/api/quote/${symbol}`)
     .then((res) => {setQuote(res.data);})
     .catch((err) => console.error(err));
  }
  const refreshAccountData = () => {
    axios
    .get('http://localhost:5000/api/account')
    .then((res) => setAccount(res.data))
    .catch((err) => console.error(err));

    axios
    .get('http://localhost:5000/api/positions')
    .then((res) => setPositions(res.data))
    .catch((err) => console.error(err));

    axios
    .get('http://localhost:5000/api/order-history')
    .then((res) => setOrderHistory(res.data))
    .catch((err) => console.error(err));


  }
  const makeTrade = () =>{
    if (!symbol || quote === null){
      alert('Error: You must scan a stock before trading!');
      return;
    }
    axios 
    .post('http://localhost:5000/api/orders',{
      symbol: symbol,
      quantity :Number(quantity),
      tradeAction: tradeAction,
      // These are what we are sending back ^
    })
    .then((res) => {
      alert(`Trade Successful: ${tradeAction} ${quantity} shares of ${symbol}`);
      refreshAccountData()
    })
    .catch((err) => {console.error(err); 
     alert('Trade Failed. Check console')
    })
  
  };
  

   

  return (
    <div
      style={{
        padding: '20px',
        fontFamily: 'Times New Roman',
        backgroundColor: '#090a0f',
        color: '#00ffcc',
        minHeight: '100vh',
      }}
    >
      <h1
        style={{
          fontFamily: 'Times New Roman',
        }}
      >
        📈 Day Trading Simulator
      </h1>

      {/* Server Status Card */}
      <div
        style={{
          padding: '20px',
          backgroundColor: '#12141d',
          marginTop: '20px',
          marginBottom: '20px',
          border: '1px solid #00ffcc',
          borderRadius: '8px',
          boxShadow: '0 0 10px rgba(0, 255, 204, 0.2)',
        }}
      >
        <h3>Backend Server Status:</h3>

        <p
          style={{
            color: serverStatus.includes('up and running')
              ? '#00ffcc'
              : '#ff0055',
            fontWeight: 'bold',
          }}
        >
          {serverStatus}
        </p>
      </div>

      {/* Account Info Card */}
      <div
        style={{
          padding: '20px',
          backgroundColor: '#12141d',
          marginTop: '20px',
          marginBottom: '20px',
          border: '1px solid #00ffcc',
          borderRadius: '8px',
          boxShadow: '0 0 10px rgba(0, 255, 204, 0.2)',
        }}
      >
        <h3>Account Overview</h3>

        {account ? (
          <div>
            <p>
              <strong>Cash:</strong> $
              {Number(account.cash).toLocaleString()}
            </p>

            <p>
              <strong>Buying Power:</strong> $
              {Number(account.buying_power).toLocaleString()}
            </p>

            <p>
              <strong>Equity:</strong> $
              {Number(account.equity).toLocaleString()}
            </p>
          </div>
        ) : (
          <p>Loading account details...</p>
        )}
      </div>

      {/* Stock Quote Card */}
      <div
        style={{
          padding: '20px',
          backgroundColor: '#12141d',
          marginTop: '20px',
          marginBottom: '20px',
          border: '1px solid #00ffcc',
          borderRadius: '8px',
          boxShadow: '0 0 10px rgba(0, 255, 204, 0.2)',
        }}
      >

        <div ></div>
        <h3>Asset Scanner</h3>
        {/* Input Area */}
        <div>
          <input
            type="text"
            placeholder="Enter Ticker (e.g. AAPL)"
            value={symbol}
            /* onChange = run something wehen the users changes the input
            So when the user A reacts detects a change then types P reacts detects another change 
            onChange={(event) => setSymbol(...)} NOT onChange={() => setSymbol(...)} because this is something that you want to execute while react is building page
            e is the event object informer. The broswers fives function the info about what just happened.
            */
            onChange={(event) => setSymbol(event.target.value.toUpperCase())}
            style={{
              padding: '10px',
              backgroundColor: '#12141d',
              color: '#00ffcc',
              marginTop: '20px',
              marginBottom: '20px',
              border: '1px solid #00ffcc',
              borderRadius: '8px',
              boxShadow: '0 0 10px rgba(0, 255, 204, 0.2)',
            }}
          />
          {/* Trade Execution Card */}
          <div
              style={{
              padding: '20px',
              backgroundColor: '#12141d',
              marginTop: '20px',
              marginBottom: '20px',
              border: '1px solid #00ffcc',
              borderRadius: '8px',
              boxShadow: '0 0 10px rgba(0, 255, 204, 0.2)',
        }}
      >
         {/* Trade Execution Engine*/}
            <div style={{ marginBottom: '15px' }}>
              {/* Dropdown for Buy / Sell */}
              <select 
                value={tradeAction}
                onChange={(event) => setTradeAction(event.target.value)}
                style={{
                padding: '10px',
                backgroundColor: '#090a0f',
                color: '#00ffcc',
                border: '1px solid #00ffcc',
                marginRight: '10px',
                }}
                >
                  <option value="buy">BUY</option>
                  <option value="sell">SELL</option>
                </select>

          {/*Number Input for Quantity*/}
            <input 
              type="number"
              value={quantity}
              onChange={(event) => setQuantity(event.target.value)}
              style={{
                padding: '10px',
                backgroundColor: '#090a0f',
                color: '#00ffcc',
                border: '1px solid #00ffcc',
                width: '80px',
                marginRight: '10px',
                }}
                />
                <span>Shares</span>
                </div>

          {/* Submit Button */}
            <button
              onClick={makeTrade}
              style={{
                padding: '10px 20px',
                backgroundColor: tradeAction === 'buy' ? '#00ffcc' : '#ff0055',
                color: '#090a0f',
                border: 'none',
                borderRadius: '8px',
                fontWeight: 'bold',
                cursor: 'pointer',
          }}
        >
          SUBMIT ORDER
          </button>
      </div>
          <button
            onClick= {getQuote}
            style={{
              padding: '10px 20px',
              backgroundColor: '#00ffcc',
              color: '#090a0f',
              border: 'none',
              borderRadius: '8px',
              fontWeight: 'bold',
              cursor: 'pointer',
              marginLeft: '10px',
            }}
          >
            SCAN
          </button>
        </div>
        <div style={{ marginTop: '15px' }}>

          {quote ? ( 
            <p> <strong>{quote.symbol}</strong> ${Number(quote.price).toFixed(2)}</p>
          ) : ( /*This is the or else part or the true/false */
          <p>Ready to scan...</p>
          )}
        </div>
      </div>
        {/* Open Positions Card */}
      <div
        style={{
          padding: '20px',
          backgroundColor: '#12141d',
          marginTop: '20px',
          marginBottom: '20px',
          border: '1px solid #00ffcc',
          borderRadius: '8px',
          boxShadow: '0 0 10px rgba(0, 255, 204, 0.2)',
        }}
      >
        <h3>Open Positions</h3>
        {positions.length > 0 ? ( // .length to check if area is empty or not > 0 true or false thing again if else statement 
          positions.map((position) => ( // returns array 
            <div key={position.symbol} style={{ marginBottom: '10px' }}>
                <p>
                    <strong>{position.symbol}</strong> — {position.qty} shares
                    <br />
                    Avg Entry: ${Number(position.avgEntryPrice).toFixed(2)} | 
                    Current: ${Number(position.currentPrice).toFixed(2)}
                    <br /> /
                    Unrealized P&L: ${Number(position.unrealizedPl).toFixed(2)}
                </p>
            </div>
        ))
    ) : ( // this is the else part of the ternary ^ if is above started by ?
        <p>No open positions</p>
    )}
     </div>
       <div
        style={{
          padding: '20px',
          backgroundColor: '#12141d',
          marginTop: '20px',
          marginBottom: '20px',
          border: '1px solid #00ffcc',
          borderRadius: '8px',
          boxShadow: '0 0 10px rgba(0, 255, 204, 0.2)',
        }}>
           <h3> Order History </h3>
        {orderHistory.length > 0 ? ( // .length to check if area is empty or not > 0 true or false thing again if else statement 
          orderHistory.map((order) => ( // returns array 
            <div key={order.id} style={{ marginBottom: '10px' }}>
                <p>
                    <strong>{order.symbol}</strong> — {order.qty} shares
                    <br />
                    Status: {order.status}
                </p>
            </div>
        ))
    ) : ( // this is the else part of the ternary ^ if is above started by ?
        <p>No orders</p>
    )}
      </div>
    </div>
  );
}

export default App;
 /* This is the basic function formation  
    const sayHello = () => {
        console.log("Hello");
    }; 
    */
//{quote ? ( : This is checking React's memory to see if quote exist yet? (True or False)
//.toFixed(2). This is a built-in JavaScript math tool that forces exactly two decimal places (so a price of 214.3 becomes $214.30
//br force new line inside the <p>
// Number() is a defensive habit — guarantees you're doing math/formatting on an actual number type, not accidentally a string that looks like a number
