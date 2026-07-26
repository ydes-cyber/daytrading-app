import { useEffect, useState } from 'react';
import axios from 'axios';

function App() {
  // Reacts way of saying that it remembers that data changes over time
  // useState is holding live daa and auto updates when that data changes
  const [serverStatus, setServerStatus] = useState('Connecting to backend...');
// A function that auto runs when component first loads on to the screen
// This matters because when a trader open the app you immediatly want to fetch live market prices 
// or user portfolio balances from your backend
//useEffects is used to trigger that info grab when the pages if booted up
  useEffect(() => {
    // Check connection with backend server on Port 5000
    axios.get('http://localhost:5000/api/health') // sends an HTTP request over the network from your browser to your server.
      .then((res) => setServerStatus(res.data.status))
      .catch((err) => setServerStatus('Backend server is offline! Make sure Node server is running.'));
  }, []);

  return (
    <div style={{ padding: '40px', fontFamily: 'time-new-roman', backgroundColor: '#131722', color: '#fff', minHeight: '100vh' }}>
      <h1>📈 Day Trading Simulator</h1>
      <div style={{ padding: '20px', borderRadius: '8px', backgroundColor: '#1e222d', marginTop: '20px', border: '1px solid #2a2e39' }}>
        <h3>Backend Server Status:</h3>
        <p style={{ color: serverStatus.includes('up and running') ? '#00e676' : '#ff5252', fontWeight: 'bold' }}>
          {serverStatus}
        </p>
      </div>
    </div>
  );
}

export default App;