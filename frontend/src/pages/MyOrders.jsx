
import React, { useEffect, useState } from 'react';

function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchOrders() {
      try {
        const response = await fetch(
          'http://localhost:5000/api/orders/my-orders',
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem('token')}`
            }
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || 'Orders load failed');
        }

        setOrders(data.orders || []);

      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchOrders();
  }, []);

  if (loading) return <h2 style={{ textAlign: 'center' }}>Loading Orders...</h2>;

  if (error) return <h2 style={{ textAlign: 'center', color: 'red' }}>{error}</h2>;

  return (
    <div style={containerStyle}>
      <h1>My Orders</h1>

      {orders.length === 0 ? (
        <p>You have not placed any orders yet.</p>
      ) : (
        orders.map((order) => (
          <div key={order._id} style={orderStyle}>
            <h3>Order ID: {order._id}</h3>

            <p>
              <strong>Status:</strong> {order.status}
            </p>

            <p>
              <strong>Delivery Address:</strong> {order.deliveryAddress}
            </p>

            <p>
              <strong>Phone:</strong> {order.phone}
            </p>

            <h4>Ordered Foods:</h4>

            {order.items.map((item, index) => (
              <p key={index}>
                {item.food?.name || 'Food'} × {item.quantity}
                {' — Rs. '}{item.price * item.quantity}
              </p>
            ))}

            <h3>Total: Rs. {order.totalAmount}</h3>

            <p>
              <strong>Order Date:</strong>{' '}
              {new Date(order.createdAt).toLocaleDateString()}
            </p>
          </div>
        ))
      )}
    </div>
  );
}

const containerStyle = {
  maxWidth: '900px',
  margin: '40px auto',
  padding: '20px'
};

const orderStyle = {
  background: 'white',
  padding: '20px',
  marginBottom: '20px',
  borderRadius: '10px',
  boxShadow: '0 2px 8px #ddd'
};

export default MyOrders;
