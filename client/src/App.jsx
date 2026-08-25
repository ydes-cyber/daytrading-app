import { useEffect, useState } from 'react';
import axios from 'axios';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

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
  const [orderSearch, setOrderSearch] = useState('');
  const [orderFilter, setOrderFilter] = useState('all');
  const [orderDateFilter, setOrderDateFilter] = useState('all');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [barData, setBarData] = useState([]);

  const gridStyle = {
    display: 'grid',
    gridTemplateColumns: '2fr 1fr',
    gridTemplateRows: 'auto auto auto',
    gridTemplateAreas: `
      "header header"
      "chart order"
      "volume order"
      "position position"
    `,
    gap: '15px',
  };

  const colors = {
    header: '#ffffff',
    chart: '#ffee00',
    order: '#ff8800',
    volume: '#a020f0',
    position: '#00ffcc',
  };

  const filteredOrders = orderHistory.filter((order) => {
    const matchesSearch = order.symbol.includes(orderSearch);
    const matchesFilter = orderFilter === 'all' || order.side === orderFilter;
    return matchesSearch && matchesFilter;
  });

  // Runs when the component first loads
  useEffect(() => {
    // Check connection with backend server on Port 5000
    axios
      .get('http://localhost:5000/api/health')
      .then((res) => setServerStatus(res.data.status))
      .catch((err) => setServerStatus('Backend server is offline!'));
      
    // Get account information
    refreshAccountData();
  }, []);

  const getQuote = () => {
    if (!symbol) {
      return;
    }
    setIsScanning(true);
    axios
      // Taking the base url and sticking the letter that the user type (+symbol) to the end
      .get(`http://localhost:5000/api/quote/${symbol}`)
      .then((res) => setQuote(res.data))
      .catch((err) => console.error(err))
      .finally(() => setIsScanning(false));
  }

  const getBars = () => {
    if (!symbol) return;
    axios.get(`http://localhost:5000/api/bars/${symbol}`)
      .then((res) => setBarData(res.data))
      .catch((err) => console.error(err));
  };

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

  const makeTrade = () => {
    if (!symbol || quote === null) {
      alert('Error: You must scan a stock before trading!');
      return;
    }
    if (Number(quantity) <= 0 || Number(quantity) % 1 != 0) {
      alert('Error: Quanitity must be a positive whole numbber');
      return;
    }
     if(tradeAction === 'sell'){
      const heldPosition = positions.find((pos) => pos.symbol === symbol);
      if (!heldPosition || Number(heldPosition.qty) < Number(quantity)) {
        alert(`Error: You only have ${heldPosition ? heldPosition.qty : 0} shares of ${symbol} to sell.`);
        return;
      }
    }

    setIsSubmitting(true);

    axios
      .post('http://localhost:5000/api/orders', {
        symbol: symbol,
        quantity: Number(quantity),
        tradeAction: tradeAction,
        // These are what we are sending back ^
      })
      .then((res) => {
        alert(`Trade Successful: ${tradeAction} ${quantity} shares of ${symbol}`);
        refreshAccountData();
        setQuote(null); // forces scan before trade and stops against submitting the same trade twice
        setSymbol('');
        setQuantity(1);
      })
      .catch((err) => {
        console.error(err);
        const message = err.response?.data?.error || 'Unknown error occurred';
        alert(`Trade Failed: ${message}`);
      })
      .finally(() => {
        setIsSubmitting(false);
      });
  };

  return (
    <div
      style={{
        ...gridStyle,
        padding: '20px',
        fontFamily: 'Times New Roman',
        backgroundColor: '#090a0f',
        color: '#00ffcc',
        minHeight: '100vh',
      }}
    >
      <h1
        style={{
          gridArea: 'header',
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
        US Markets: 9:30 AM – 4:00 PM ET (Mon–Fri)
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

      {/* Volume Placeholder */}
      <div>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={barData}>
            <XAxis dataKey="timestamp" tick={false} />
            <YAxis domain={['auto', 'auto']} />
            <Tooltip />
            <Line type="monotone" dataKey="close" stroke={colors.chart} dot={false} />
          </LineChart>
        </ResponsiveContainer>
        <h3>Volume</h3>
        <p>Volume data coming soon...</p>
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
        <div></div>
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
              border: `1px solid ${colors.header}`,
            }}
          />
          <button
            onClick={getQuote}
            disabled={isScanning}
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
            {isScanning ? 'SCANNING...' : 'SCAN'}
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

      {/* Main Chart Card (Fixed from your paste) */}
      <div 
        style={{ 
          gridArea: 'chart', 
          padding: '20px',
          backgroundColor: '#12141d',
          marginTop: '20px',
          marginBottom: '20px',
          border: '1px solid #00ffcc',
          borderRadius: '8px',
          boxShadow: '0 0 10px rgba(0, 255, 204, 0.2)', 
        }}
      >
        <h3 style={{ color: colors.header }}>{symbol || 'Select a stock'} Chart</h3>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={barData}>
            <XAxis dataKey="timestamp" tick={{ fontSize: 10 }} />
            <YAxis domain={['auto', 'auto']} />
            <Tooltip />
            <Line type="monotone" dataKey="close" stroke={colors.chart} dot={false} strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Trade Execution Card */}
      <div
        style={{
          gridArea: 'order',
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
          disabled={isSubmitting}
          style={{
            padding: '10px 20px',
            backgroundColor: tradeAction === 'buy' ? '#00ffcc' : '#ff0055',
            color: '#090a0f',
            border: 'none',
            borderRadius: '8px',
            fontWeight: 'bold',
            cursor: 'pointer',
            opacity: isSubmitting ? 0.5 : 1,
          }}
        >
          {isSubmitting ? 'SUBMITTING...' : 'SUBMIT ORDER'}
        </button>
      </div>

      {/*Open Positions Card*/}
      <div
        style={{
          gridArea: 'position',
          padding: '20px',
          backgroundColor: '#12141d',
          marginTop: '20px',
          marginBottom: '20px',
          border: `1px solid ${colors.position}`,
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

      {/* Order History */}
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
        <h3>Order History</h3>

        {/* Search and Filters */}
        <div
          style={{
            display: 'flex',
            gap: '10px',
            marginBottom: '15px',
            flexWrap: 'wrap',
          }}
        >
          {/* Search by ticker */}
          <input
            type="text"
            placeholder="Search AAPL"
            value={orderSearch}
            onChange={(event) =>
              setOrderSearch(event.target.value.toUpperCase())
            }
            style={{
              padding: '10px',
              backgroundColor: '#090a0f',
              color: '#00ffcc',
              border: '1px solid #00ffcc',
              borderRadius: '6px',
            }}
          />

          {/* Buy / Sell / All */}
          <select
            value={orderFilter}
            onChange={(event) => setOrderFilter(event.target.value)}
            style={{
              padding: '10px',
              backgroundColor: '#090a0f',
              color: '#00ffcc',
              border: '1px solid #00ffcc',
              borderRadius: '6px',
            }}
          >
            <option value="all">All</option>
            <option value="buy">Buy</option>
            <option value="sell">Sell</option>
          </select>

          {/* Date Filter */}
          <select
            value={orderDateFilter}
            onChange={(event) =>
              setOrderDateFilter(event.target.value)
            }
            style={{
              padding: '10px',
              backgroundColor: '#090a0f',
              color: '#00ffcc',
              border: '1px solid #00ffcc',
              borderRadius: '6px',
            }}
          >
            <option value="all">Date Range</option>
            <option value="today">Today</option>
            <option value="week">This Week</option>
            <option value="month">This Month</option>
          </select>
        </div>

        {/* Scrollable Order History */}
        <div
          style={{
            maxHeight: '400px',
            overflowY: 'auto',
            paddingRight: '8px',
          }}
        >
          {filteredOrders.length > 0 ? (
            filteredOrders.map((order) => (
              <div
                key={order.id}
                style={{
                  padding: '12px 0',
                  borderBottom: '1px solid #2a2d38',
                }}
              >
                <strong>{order.symbol}</strong>
                {' '}
                <span
                  style={{
                    color:
                      order.side === 'buy'
                        ? '#00ffcc'
                        : '#ff0055',
                    fontWeight: 'bold',
                  }}
                >
                  {order.side?.toUpperCase()}
                </span>
                {' '}
                {order.qty} shares
                {' '}
                ${Number(order.filled_avg_price || 0).toFixed(2)}
                <br />
                <span style={{ color: '#888' }}>
                  Status: {order.status}
                </span>
              </div>
            ))
          ) : (
            <p>No orders</p>
          )}
        </div>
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