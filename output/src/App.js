import React, { useState } from 'react';
import './App.css'; // Import the CSS for this component

function App() {
  // Declare a state variable 'count' and a function 'setCount' to update it.
  // The initial value of count is 0.
  const [count, setCount] = useState(0);

  // Function to handle incrementing the count
  const handleIncrement = () => {
    setCount(prevCount => prevCount + 1);
  };

  // Function to handle decrementing the count
  const handleDecrement = () => {
    setCount(prevCount => prevCount - 1);
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>Simple React Counter</h1>
      </header>
      <main className="counter-container">
        <p className="counter-display">Count: {count}</p>
        <div className="button-group">
          <button className="counter-button decrement" onClick={handleDecrement}>
            Decrement
          </button>
          <button className="counter-button increment" onClick={handleIncrement}>
            Increment
          </button>
        </div>
      </main>
      <footer className="app-footer">
        <p>&copy; 2023 Agent Pixel. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default App;
