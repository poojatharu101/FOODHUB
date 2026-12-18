import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../CartContext.jsx';
import './Cart.css';

function Cart() {
  const {
    cartItems,
    removeFromCart,
    updateQuantity,
    totalItems,
    totalPrice
  } = useCart();

  return (
    <div className="cart-container">

      <nav className="cart-navbar">
        <h1>FOOD<span>HUB</span></h1>
        <Link to="/home">Continue Shopping</Link>
      </nav>

      <div className="cart-content">
        <h2>My Shopping Cart 🛒</h2>

        {cartItems.length === 0 ? (
          <div className="empty-cart">
            <h3>Your Cart is Empty!</h3>
            <p>Please add some delicious food.</p>
            <Link to="/home">Order Food</Link>
          </div>
        ) : (
          <>
            <div className="cart-items">

              {cartItems.map((item) => (
                <div className="cart-item" key={item.name}>

                  <img
                    src={`https://images.unsplash.com/${item.image}?w=200&auto=format&fit=crop`}
                    alt={item.name}
                  />

                  <div className="cart-item-details">
                    <h3>{item.name}</h3>

                    <p>Price: Rs. {item.price}</p>

                    <div className="quantity-control">

                      <button
                        className="quantity-btn"
                        onClick={() => updateQuantity(item.name, -1)}
                      >
                        -
                      </button>

                      <span>{item.quantity}</span>

                      <button
                        className="quantity-btn"
                        onClick={() => updateQuantity(item.name, 1)}
                      >
                        +
                      </button>

                    </div>

                    <h4>
                      Subtotal: Rs. {item.price * item.quantity}
                    </h4>
                  </div>

                  <button
                    className="remove-btn"
                    onClick={() => removeFromCart(item.name)}
                  >
                    Remove
                  </button>

                </div>
              ))}

            </div>

            <div className="cart-summary">

              <h3>Total Items: {totalItems}</h3>

              <h2>Total Amount: Rs. {totalPrice}</h2>

              <Link
                to="/checkout"
                className="checkout-btn"
                style={{ display: 'inline-block', textDecoration: 'none' }}
              >
                Proceed to Checkout
              </Link>

            </div>
          </>
        )}

      </div>
    </div>
  );
}

export default Cart;