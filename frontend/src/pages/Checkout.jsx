
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../CartContext.jsx';

function Checkout() {
  const { cartItems, totalItems, totalPrice, clearCart } = useCart();
  const navigate = useNavigate();

  const savedUser = localStorage.getItem('user');
  const user = savedUser ? JSON.parse(savedUser) : null;

  const [formData, setFormData] = useState({
    fullName: user?.fullName || user?.name || '',
    phone: user?.phone || '',
    address: ''
  });

  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage('');

    if (!localStorage.getItem('token') || !user) {
      alert('Please login before placing an order!');
      navigate('/login');
      return;
    }

    if (cartItems.length === 0) {
      setMessage('Your cart is empty!');
      return;
    }

    try {
      setLoading(true);

      if (paymentMethod === 'eSewa' || paymentMethod === 'Khalti') {
        const confirmPayment = window.confirm(
          `This is a DEMO ${paymentMethod} payment.\n\nAmount: Rs. ${totalPrice}\n\nDo you want to simulate successful payment?`
        );

        if (!confirmPayment) {
          setMessage('Payment cancelled!');
          return;
        }
      }

      const orderData = {
        items: cartItems.map((item) => ({
          food: item.id || item._id,
          quantity: Number(item.quantity)
        })),
        deliveryAddress: formData.address,
        phone: formData.phone
      };

      const response = await fetch(
        'http://localhost:5000/api/orders',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          },
          body: JSON.stringify(orderData)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || 'Order placement failed!');
        return;
      }

      clearCart();
      navigate('/order-success');

    } catch (error) {
      console.error('Order Error:', error);
      setMessage('Server connection failed!');
    } finally {
      setLoading(false);
    }
  }

  if (!localStorage.getItem('token') || !user) {
    return (
      <div style={{ textAlign: 'center', marginTop: '100px' }}>
        <h2>Please Login First!</h2>
        <p>You need to login before checkout.</p>
        <button onClick={() => navigate('/login')}>
          Go to Login
        </button>
      </div>
    );
  }

  return (
    <div style={containerStyle}>
      <h1>Checkout</h1>

      <form onSubmit={handleSubmit}>
        <label>Full Name</label>
        <input
          type="text"
          name="fullName"
          value={formData.fullName}
          onChange={handleChange}
          required
          style={inputStyle}
        />

        <label>Phone Number</label>
        <input
          type="tel"
          name="phone"
          value={formData.phone}
          onChange={handleChange}
          required
          style={inputStyle}
        />

        <label>Delivery Address</label>
        <textarea
          name="address"
          value={formData.address}
          onChange={handleChange}
          required
          style={{ ...inputStyle, minHeight: '100px' }}
        />

        <h2>Order Summary</h2>

        {cartItems.map((item) => (
          <p key={item.id || item._id || item.name}>
            {item.name} × {item.quantity} — Rs. {item.price * item.quantity}
          </p>
        ))}

        <hr />

        <h3>Total Items: {totalItems}</h3>
        <h2>Total Price: Rs. {totalPrice}</h2>

        <h2>Select Payment Method</h2>

        <div style={paymentBox}>
          <label style={radioStyle}>
            <input
              type="radio"
              value="COD"
              checked={paymentMethod === 'COD'}
              onChange={(e) => setPaymentMethod(e.target.value)}
            />
            Cash on Delivery (COD)
          </label>

          <label style={radioStyle}>
            <input
              type="radio"
              value="eSewa"
              checked={paymentMethod === 'eSewa'}
              onChange={(e) => setPaymentMethod(e.target.value)}
            />
            Pay with eSewa (Demo)
          </label>

          <label style={radioStyle}>
            <input
              type="radio"
              value="Khalti"
              checked={paymentMethod === 'Khalti'}
              onChange={(e) => setPaymentMethod(e.target.value)}
            />
            Pay with Khalti (Demo)
          </label>
        </div>

        {paymentMethod !== 'COD' && (
          <p style={{ color: '#d97706' }}>
            Demo Mode: No real money will be deducted.
          </p>
        )}

        {message && (
          <p style={{ color: 'red' }}>{message}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          style={buttonStyle}
        >
          {loading ? 'Processing...' : 'Confirm Order'}
        </button>
      </form>
    </div>
  );
}

const containerStyle = {
  maxWidth: '700px',
  margin: '40px auto',
  padding: '25px',
  boxShadow: '0 0 10px #ddd',
  borderRadius: '10px'
};

const inputStyle = {
  width: '100%',
  padding: '12px',
  margin: '10px 0 20px',
  border: '1px solid #ccc',
  borderRadius: '5px',
  boxSizing: 'border-box'
};

const paymentBox = {
  border: '1px solid #ddd',
  borderRadius: '8px',
  padding: '15px',
  margin: '15px 0'
};

const radioStyle = {
  display: 'block',
  padding: '12px',
  cursor: 'pointer'
};

const buttonStyle = {
  width: '100%',
  padding: '14px',
  backgroundColor: '#e67e22',
  color: 'white',
  border: 'none',
  borderRadius: '5px',
  cursor: 'pointer',
  fontSize: '16px'
};

export default Checkout;
