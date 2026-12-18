import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../CartContext.jsx';
import { useFoods } from '../FoodContext.jsx';
import './Home.css';

function Home() {
  const { addToCart, totalItems } = useCart();
  const { foods } = useFoods();

  const navigate = useNavigate();

  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('user');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  function handleLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');

    setUser(null);

    alert('Logout successful!');
    navigate('/login');
  }

  function getImage(image, food) {
    if (image) {
      if (
        image.startsWith('data:') ||
        image.startsWith('http://') ||
        image.startsWith('https://')
      ) {
        return image;
      }

      return `https://images.unsplash.com/${image}?w=500&auto=format&fit=crop`;
    }

    const category = (food.category || '').toLowerCase();
    const name = (food.name || '').toLowerCase();

    if (category.includes('burger') || name.includes('burger')) {
      return 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500';
    }

    if (category.includes('pizza') || name.includes('pizza')) {
      return 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500';
    }

    if (category.includes('momo') || name.includes('momo')) {
      return 'https://images.unsplash.com/photo-1563245372-f21724e3856d?w=500';
    }

    if (category.includes('snack') || name.includes('fries')) {
      return 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=500';
    }

    return 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500';
  }

  return (
    <div className="home-container">

      {/* Navbar */}
      <nav className="navbar">
        <h1 className="home-logo">
          FOOD<span>HUB</span>
        </h1>

        <ul className="nav-links">
          <li><Link to="/home">Home</Link></li>
          <li><a href="#menu">Menu</a></li>
          <li><a href="#about">About</a></li>
          <li><a href="#contact">Contact</a></li>
        </ul>

        <div className="nav-buttons">

          <Link to="/cart" className="nav-login">
            🛒 Cart ({totalItems})
          </Link>

          {user ? (
            <>
              <Link to="/my-orders" className="nav-login">
                My Orders
              </Link>

              <span style={{
                fontWeight: 'bold',
                color: '#333',
                margin: '0 10px'
              }}>
                Hi, {user.fullName || user.name}
              </span>

              <button
                className="nav-signup"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-login">
                Login
              </Link>

              <Link to="/register" className="nav-signup">
                Sign Up
              </Link>
            </>
          )}

        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero">

        <div className="hero-content">
          <h1>
            Delicious Food,<br />
            Delivered <span>To You!</span>
          </h1>

          <p>
            Order your favourite food from FOODHUB.
            Fresh, tasty and delivered to your doorstep.
          </p>

          <button
            className="order-btn"
            onClick={() =>
              document.getElementById('menu').scrollIntoView({
                behavior: 'smooth'
              })
            }
          >
            Order Now
          </button>
        </div>

        <div className="hero-image">
          <img
            src="https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500&auto=format&fit=crop&q=60"
            alt="Delicious Burger"
          />
        </div>

      </section>

      {/* Popular Foods */}
      <section className="menu-section" id="menu">

        <h2>Our Popular Foods</h2>

        <p className="menu-description">
          Explore our delicious food collection.
        </p>

        <div className="food-cards">

          {foods.map((food) => (
            <div className="food-card" key={food.id}>

              <img
                className="food-image"
                src={getImage(food.image, food)}
                alt={food.name}
              />

              <h3>{food.name}</h3>

              <p>{food.description}</p>

              <h4>Rs. {food.price}</h4>

              <button onClick={() => addToCart(food)}>
                Add to Cart
              </button>

            </div>
          ))}

        </div>
      </section>

      {/* About Section */}
      <section className="about-section" id="about">
        <h2>About FOODHUB</h2>

        <p>
          FOODHUB is an online food ordering platform
          where customers can explore and order their
          favourite meals easily.
        </p>
      </section>

      {/* Footer */}
      <footer className="footer" id="contact">
        <h2>FOOD<span>HUB</span></h2>

        <p>Delicious Food Delivered To Your Doorstep.</p>

        <p>Contact: foodhub@example.com</p>

        <p>© 2026 FOODHUB. All Rights Reserved.</p>
      </footer>

    </div>
  );
}

export default Home;