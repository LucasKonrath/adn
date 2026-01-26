import React, { useState } from 'react';
import './App.css';

function App() {
  // Declare a state variable 'count' and a function 'setCount' to update it.
  // Initialize 'count' to 0.
  const [count, setCount] = useState(0);

  // Function to increment the count
  const increment = () => {
    setCount(prevCount => prevCount + 1);
  };

  // Function to decrement the count
  const decrement = () => {
    setCount(prevCount => prevCount - 1);
  };

  return (
    <div className="app-container">
      <div className="counter-card">
        <h1>Simple React Counter</h1>
        <p className="count-display">{count}</p>
        <div className="buttons-container">
          <button onClick={decrement} className="counter-button decrement">
            Decrement
          </button>
          <button onClick={increment} className="counter-button increment">
            Increment
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;
