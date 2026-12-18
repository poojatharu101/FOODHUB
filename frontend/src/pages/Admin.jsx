import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useFoods } from '../FoodContext.jsx';

function Admin() {
  const { foods, addFood, updateFood, deleteFood } = useFoods();

  const [formData, setFormData] = useState({
    name: '',
    price: '',
    category: '',
    image: ''
  });

  const [editId, setEditId] = useState(null);

  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);

  // SALES REPORT STATES
  const [report, setReport] = useState(null);
  const [loadingReport, setLoadingReport] = useState(true);

  function getAuthHeaders() {
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('token')}`
    };
  }

  // FETCH ORDERS
  async function fetchOrders() {
    try {
      setLoadingOrders(true);

      const response = await fetch(
        'http://localhost:5000/api/orders',
        {
          method: 'GET',
          headers: getAuthHeaders()
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to load orders');
      }

      setOrders(
        data.map((order) => ({
          ...order,
          status: order.status || 'Pending'
        }))
      );

    } catch (error) {
      console.error('Fetch Orders Error:', error);
      alert(error.message);

    } finally {
      setLoadingOrders(false);
    }
  }

  // FETCH SALES REPORT
  async function fetchReports() {
    try {
      setLoadingReport(true);

      const response = await fetch(
        'http://localhost:5000/api/admin/reports',
        {
          method: 'GET',
          headers: getAuthHeaders()
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to load sales report');
      }

      setReport(data);

    } catch (error) {
      console.error('Fetch Report Error:', error);
      alert(error.message);

    } finally {
      setLoadingReport(false);
    }
  }

  // LOAD DATA WHEN ADMIN PAGE OPENS
  useEffect(() => {
    fetchOrders();
    fetchReports();
  }, []);

  // UPDATE ORDER STATUS
  async function handleStatusChange(orderId, newStatus) {
    try {
      const response = await fetch(
        `http://localhost:5000/api/orders/${orderId}`,
        {
          method: 'PUT',
          headers: getAuthHeaders(),
          body: JSON.stringify({
            status: newStatus
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || 'Status update failed!');
        return;
      }

      setOrders((oldOrders) =>
        oldOrders.map((order) =>
          order._id === orderId
            ? {
                ...order,
                ...data.order,
                status: data.order.status || newStatus
              }
            : order
        )
      );

      // Refresh report after status update
      fetchReports();

      alert('Order status updated successfully!');

    } catch (error) {
      console.error('Update Status Error:', error);
      alert('Server connection failed!');
    }
  }

  // FORM INPUT CHANGE
  function handleChange(e) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  }

  // IMAGE UPLOAD
  function handleImageChange(e) {
    const file = e.target.files[0];

    if (file) {
      const reader = new FileReader();

      reader.onloadend = () => {
        setFormData((oldData) => ({
          ...oldData,
          image: reader.result
        }));
      };

      reader.readAsDataURL(file);
    }
  }

  // RESET FORM
  function resetForm() {
    setFormData({
      name: '',
      price: '',
      category: '',
      image: ''
    });

    setEditId(null);
  }

  // ADD OR UPDATE FOOD
  function handleSubmit(e) {
    e.preventDefault();

    const foodData = {
      ...formData,
      price: Number(formData.price),
      description: `Delicious ${formData.name}`,
      image: formData.image || 'photo-1546069901-ba9599a7e63c'
    };

    if (editId !== null) {
      updateFood({
        ...foodData,
        id: editId
      });
    } else {
      addFood(foodData);
    }

    resetForm();
  }

  // EDIT FOOD
  function handleEdit(food) {
    setEditId(food.id);

    setFormData({
      name: food.name,
      price: food.price,
      category: food.category,
      image: food.image
    });

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }

  // DELETE FOOD
  function handleDelete(id) {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this food?'
    );

    if (confirmDelete) {
      deleteFood(id);
    }
  }

  // FOOD IMAGE URL
  function getImage(image) {
    if (!image) {
      return 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500';
    }

    if (image.startsWith('data:')) {
      return image;
    }

    return `https://images.unsplash.com/${image}?w=500&auto=format&fit=crop`;
  }

  return (
    <div style={pageStyle}>

      <h1 style={{ color: '#ff5722' }}>
        FOODHUB Admin Dashboard
      </h1>

      <h3>Total Foods: {foods.length}</h3>
      <h3>Total Orders: {orders.length}</h3>

      <Link to="/home" style={linkStyle}>
        Go to Home Page
      </Link>

      {/* ================= FOOD MANAGEMENT ================= */}

      <div style={formBoxStyle}>

        <h2>
          {editId !== null ? 'Edit Food' : 'Add New Food'}
        </h2>

        <form onSubmit={handleSubmit}>

          <label>Food Name</label>

          <input
            type="text"
            name="name"
            placeholder="Enter food name"
            value={formData.name}
            onChange={handleChange}
            required
            style={inputStyle}
          />

          <label>Food Price</label>

          <input
            type="number"
            name="price"
            placeholder="Enter food price"
            value={formData.price}
            onChange={handleChange}
            min="1"
            required
            style={inputStyle}
          />

          <label>Food Category</label>

          <input
            type="text"
            name="category"
            placeholder="Enter food category"
            value={formData.category}
            onChange={handleChange}
            required
            style={inputStyle}
          />

          <label>Upload Food Image</label>

          <input
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            style={inputStyle}
          />

          {formData.image && (
            <div style={{ marginBottom: '20px' }}>
              <p>Image Preview:</p>

              <img
                src={getImage(formData.image)}
                alt="Food Preview"
                style={{
                  width: '150px',
                  height: '120px',
                  objectFit: 'cover',
                  borderRadius: '10px'
                }}
              />
            </div>
          )}

          <button type="submit" style={buttonStyle}>
            {editId !== null ? 'Update Food' : 'Add Food'}
          </button>

          {editId !== null && (
            <button
              type="button"
              onClick={resetForm}
              style={{
                ...buttonStyle,
                background: '#555',
                marginLeft: '10px'
              }}
            >
              Cancel
            </button>
          )}

        </form>
      </div>

      {/* ================= FOOD LIST ================= */}

      <h2>Food List</h2>

      <div style={foodGridStyle}>

        {foods.map((food) => (
          <div key={food.id} style={foodCardStyle}>

            <img
              src={getImage(food.image)}
              alt={food.name}
              style={{
                width: '100%',
                height: '150px',
                objectFit: 'cover',
                borderRadius: '8px'
              }}
            />

            <h3>{food.name}</h3>

            <p>Category: {food.category}</p>

            <h3 style={{ color: '#ff5722' }}>
              Rs. {food.price}
            </h3>

            <button
              onClick={() => handleEdit(food)}
              style={buttonStyle}
            >
              Edit
            </button>

            <button
              onClick={() => handleDelete(food.id)}
              style={{
                ...buttonStyle,
                background: '#dc3545',
                marginLeft: '8px'
              }}
            >
              Delete
            </button>

          </div>
        ))}

      </div>

      {/* ================= SALES REPORT ================= */}

      <div style={reportSectionStyle}>

        <h1 style={{ color: '#ff5722' }}>
          Sales Report
        </h1>

        <button
          onClick={fetchReports}
          style={buttonStyle}
          disabled={loadingReport}
        >
          {loadingReport ? 'Loading...' : 'Refresh Report'}
        </button>

        {loadingReport ? (
          <p>Loading Sales Report...</p>
        ) : report ? (

          <>

            {/* REPORT CARDS */}

            <div style={reportGridStyle}>

              <div style={reportCardStyle}>
                <h3>Total Orders</h3>
                <h2>{report.totalOrders ?? 0}</h2>
              </div>

              <div style={reportCardStyle}>
                <h3>Total Revenue</h3>
                <h2 style={{ color: '#28a745' }}>
                  Rs. {report.totalRevenue ?? 0}
                </h2>
                <small>Excluding Cancelled Orders</small>
              </div>

              <div style={reportCardStyle}>
                <h3>Pending Orders</h3>
                <h2>{report.pendingOrders ?? 0}</h2>
              </div>

              <div style={reportCardStyle}>
                <h3>Preparing Orders</h3>
                <h2>{report.preparingOrders ?? 0}</h2>
              </div>

              <div style={reportCardStyle}>
                <h3>Delivered Orders</h3>
                <h2>{report.deliveredOrders ?? 0}</h2>
              </div>

              <div style={reportCardStyle}>
                <h3>Cancelled Orders</h3>
                <h2>{report.cancelledOrders ?? 0}</h2>
              </div>

            </div>

            {/* POPULAR FOODS */}

            <div style={popularFoodStyle}>

              <h2>Top 5 Popular Foods</h2>

              {report.popularFoods &&
              report.popularFoods.length > 0 ? (

                report.popularFoods.map((food, index) => (

                  <div key={index} style={popularFoodItemStyle}>

                    <strong>
                      {index + 1}. {food.name || food._id}
                    </strong>

                    <span>
                      Ordered Quantity: {food.totalQuantity ?? 0}
                    </span>

                  </div>

                ))

              ) : (

                <p>No Popular Foods Data Available!</p>

              )}

            </div>

          </>

        ) : (

          <p>Sales Report is not available.</p>

        )}

      </div>

      {/* ================= CUSTOMER ORDER MANAGEMENT ================= */}

      <div style={{ marginTop: '50px' }}>

        <h1 style={{ color: '#ff5722' }}>
          Customer Orders
        </h1>

        <button
          onClick={fetchOrders}
          style={buttonStyle}
        >
          Refresh Orders
        </button>

        {loadingOrders ? (
          <p>Loading Orders...</p>
        ) : orders.length === 0 ? (
          <p>No Orders Found!</p>
        ) : (

          <div style={orderGridStyle}>

            {orders.map((order) => (

              <div key={order._id} style={orderCardStyle}>

                <h3>Order Details</h3>

                <p>
                  <strong>Order ID:</strong> {order._id}
                </p>

                <p>
                  <strong>Customer Name:</strong> {order.fullName}
                </p>

                <p>
                  <strong>Phone:</strong> {order.phone}
                </p>

                <p>
                  <strong>Address:</strong> {order.address}
                </p>

                <hr />

                <h4>Ordered Foods:</h4>

                {order.items.map((item, index) => (
                  <p key={index}>
                    {item.name} × {item.quantity}
                    {' '} — Rs. {item.price * item.quantity}
                  </p>
                ))}

                <hr />

                <p>
                  <strong>Total Items:</strong> {order.totalItems}
                </p>

                <h3 style={{ color: '#ff5722' }}>
                  Total Price: Rs. {order.totalPrice}
                </h3>

                <p>
                  <strong>Order Date:</strong>{' '}
                  {new Date(order.createdAt).toLocaleString()}
                </p>

                <p>
                  <strong>Order Status:</strong>
                </p>

                <select
                  value={order.status || 'Pending'}
                  onChange={(e) =>
                    handleStatusChange(order._id, e.target.value)
                  }
                  style={inputStyle}
                >
                  <option value="Pending">Pending</option>
                  <option value="Preparing">Preparing</option>
                  <option value="Delivered">Delivered</option>
                  <option value="Cancelled">Cancelled</option>
                </select>

              </div>

            ))}

          </div>
        )}

      </div>

    </div>
  );
}

// ================= STYLES =================

const pageStyle = {
  minHeight: '100vh',
  background: '#fff3e8',
  padding: '30px',
  fontFamily: 'Arial, sans-serif'
};

const formBoxStyle = {
  background: 'white',
  padding: '25px',
  borderRadius: '10px',
  maxWidth: '600px',
  margin: '30px 0'
};

const inputStyle = {
  width: '100%',
  padding: '12px',
  margin: '10px 0 20px',
  border: '1px solid #ccc',
  borderRadius: '6px',
  boxSizing: 'border-box'
};

const buttonStyle = {
  padding: '10px 18px',
  background: '#ff5722',
  color: 'white',
  border: 'none',
  borderRadius: '6px',
  cursor: 'pointer'
};

const linkStyle = {
  color: '#ff5722',
  display: 'inline-block',
  marginTop: '10px'
};

const foodGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
  gap: '20px',
  marginTop: '20px'
};

const foodCardStyle = {
  background: 'white',
  padding: '20px',
  borderRadius: '10px'
};

const orderGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
  gap: '20px',
  marginTop: '20px'
};

const orderCardStyle = {
  background: 'white',
  padding: '20px',
  borderRadius: '10px',
  boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  overflowWrap: 'anywhere'
};

const reportSectionStyle = {
  marginTop: '50px',
  padding: '25px',
  background: '#fff',
  borderRadius: '12px'
};

const reportGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
  gap: '20px',
  marginTop: '25px'
};

const reportCardStyle = {
  background: '#fff3e8',
  padding: '20px',
  borderRadius: '10px',
  textAlign: 'center',
  boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
};

const popularFoodStyle = {
  marginTop: '30px',
  padding: '20px',
  background: '#fff3e8',
  borderRadius: '10px'
};

const popularFoodItemStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  gap: '15px',
  padding: '12px',
  marginTop: '10px',
  background: 'white',
  borderRadius: '6px'
};

export default Admin;