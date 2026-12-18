import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  async function handleLogin(e) {
    e.preventDefault();

    try {
      setLoading(true);
      setMessage('');

      const response = await fetch(
        'http://localhost:5000/api/auth/login',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            email,
            password
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Login failed!');
      }

      if (data.user.role !== 'admin') {
        setMessage('Access Denied! Admin account required.');
        return;
      }

      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));

      setMessage('Admin Login Successful!');

      setTimeout(() => {
        navigate('/admin');
      }, 800);

    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={styles.container}>
      <div style={styles.loginBox}>

        <h1 style={styles.logo}>
          FOOD<span style={{ color: '#ff5722' }}>HUB</span>
        </h1>

        <h2 style={styles.heading}>Admin Login</h2>

        <p style={styles.description}>
          Welcome to FOODHUB Admin Panel
        </p>

        <form onSubmit={handleLogin}>

          <label style={styles.label}>Admin Email</label>

          <input
            type="email"
            placeholder="Enter admin email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={styles.input}
          />

          <label style={styles.label}>Password</label>

          <input
            type="password"
            placeholder="Enter admin password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={styles.input}
          />

          {message && (
            <p style={{
              color: message.includes('Successful') ? 'green' : 'red',
              marginBottom: '15px'
            }}>
              {message}
            </p>
          )}

          <button
            type="submit"
            style={styles.button}
            disabled={loading}
          >
            {loading ? 'Logging in...' : 'Login as Admin'}
          </button>

        </form>

        <p style={styles.backLink}>
          <Link to="/home">← Back to Home</Link>
        </p>

      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    background: '#fff3e8',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    padding: '20px',
    fontFamily: 'Arial, sans-serif'
  },

  loginBox: {
    width: '100%',
    maxWidth: '420px',
    background: 'white',
    padding: '40px 30px',
    borderRadius: '12px',
    boxShadow: '0 5px 20px rgba(0,0,0,0.1)'
  },

  logo: {
    textAlign: 'center',
    fontSize: '35px',
    marginBottom: '25px'
  },

  heading: {
    textAlign: 'center',
    marginBottom: '10px'
  },

  description: {
    textAlign: 'center',
    color: '#777',
    marginBottom: '30px'
  },

  label: {
    display: 'block',
    marginBottom: '8px',
    fontWeight: 'bold'
  },

  input: {
    width: '100%',
    padding: '13px',
    marginBottom: '20px',
    border: '1px solid #ccc',
    borderRadius: '6px',
    fontSize: '15px',
    boxSizing: 'border-box'
  },

  button: {
    width: '100%',
    padding: '14px',
    background: '#ff5722',
    color: 'white',
    border: 'none',
    borderRadius: '7px',
    fontSize: '16px',
    cursor: 'pointer'
  },

  backLink: {
    textAlign: 'center',
    marginTop: '25px'
  }
};

export default AdminLogin;