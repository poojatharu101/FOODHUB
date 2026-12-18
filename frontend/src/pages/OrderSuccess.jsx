
import React from 'react';
import { Link } from 'react-router-dom';

function OrderSuccess() {
  return (
    <div style={{
      minHeight: '100vh',
      background: '#fff3e8',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      fontFamily: 'Arial, sans-serif',
      padding: '20px'
    }}>

      <div style={{
        background: 'white',
        padding: '50px 35px',
        borderRadius: '15px',
        textAlign: 'center',
        maxWidth: '500px',
        width: '100%',
        boxShadow: '0 5px 20px rgba(0,0,0,0.1)'
      }}>

        <div style={{
          fontSize: '75px',
          marginBottom: '15px'
        }}>
          🎉
        </div>

        <h1 style={{
          color: '#28a745',
          marginBottom: '15px'
        }}>
          Order Successful!
        </h1>

        <h2 style={{ marginBottom: '15px' }}>
          Thank You for Ordering!
        </h2>

        <p style={{
          color: '#666',
          lineHeight: '1.7',
          marginBottom: '25px'
        }}>
          Your order has been placed successfully.
          We will deliver your delicious food to your doorstep.
        </p>

        <h3 style={{
          color: '#ff5722',
          marginBottom: '25px'
        }}>
          Thank You for Choosing FOODHUB ❤️
        </h3>

        <Link
          to="/home"
          style={{
            display: 'inline-block',
            background: '#ff5722',
            color: 'white',
            padding: '14px 30px',
            borderRadius: '7px',
            textDecoration: 'none',
            fontWeight: 'bold'
          }}
        >
          Back to Home
        </Link>

      </div>
    </div>
  );
}

export default OrderSuccess;
