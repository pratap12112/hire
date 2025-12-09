import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import Header from '../components/Header';
import Footer from '../components/Footer';

// Django API base URL - Update this to match your Django backend
const API_BASE_URL = 'http://127.0.0.1:8000/api';

function Login() {
  const navigate = useNavigate();

  useEffect(() => {
    // Scroll to top when component mounts
    window.scrollTo({ top: 0, behavior: 'smooth' });
    
    // Initialize AOS
    if (window.AOS) {
      window.AOS.init({
        duration: 800,
        once: true,
        offset: 50,
      });
    }
  }, []);
  
  // Login form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState('');

  // Handle Login
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);

    try {
      const response = await axios.post(`${API_BASE_URL}/login/`, {
        email: loginEmail,
        password: loginPassword,
      });

      // Success - save token if provided
      if (response.data.token) {
        localStorage.setItem('authToken', response.data.token);
      }
      if (response.data.access) {
        localStorage.setItem('accessToken', response.data.access);
      }
      if (response.data.refresh) {
        localStorage.setItem('refreshToken', response.data.refresh);
      }

      // Redirect or show success message
      alert('Login successful!');
      // Redirect to home page after successful login
      navigate('/');
      
    } catch (error) {
      // Handle error
      if (error.response) {
        // Server responded with error
        setLoginError(error.response.data.message || error.response.data.error || 'Login failed. Please check your credentials.');
      } else if (error.request) {
        // Request made but no response
        setLoginError('Unable to connect to server. Please check if Django backend is running.');
      } else {
        setLoginError('An error occurred. Please try again.');
      }
      console.error('Login error:', error);
    } finally {
      setLoginLoading(false);
    }
  };

  return (
    <>
      <Header />
      <main className="auth-page">
        <div className="container auth-container">
          <div className="auth-card" data-aos="fade-up" style={{ 
            maxWidth: '500px', 
            width: '100%'
          }}>
            <Link to="/" className="auth-back" style={{ textDecoration: 'none' }}>
              ← Back to Home
            </Link>

            <h2 className="auth-title" style={{ textAlign: 'center', marginTop: '2rem' }}>Welcome back</h2>
            <p className="auth-subtitle" style={{ textAlign: 'center' }}>
              Login to manage assessments, view reports, and monitor candidate sessions.
            </p>

            <div style={{ marginTop: '2rem' }}>
              <h3 className="auth-column-title" style={{ textAlign: 'center', marginBottom: '1.5rem' }}>Login</h3>
                <form className="auth-form" onSubmit={handleLogin}>
                  {loginError && (
                    <div className="auth-error-message">{loginError}</div>
                  )}
                  <label className="auth-label">
                    Email
                    <input
                      type="email"
                      className="auth-input"
                      placeholder="you@example.com"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      required
                      disabled={loginLoading}
                    />
                  </label>
                  <label className="auth-label">
                    Password
                    <input
                      type="password"
                      className="auth-input"
                      placeholder="••••••••"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      required
                      disabled={loginLoading}
                    />
                  </label>
                  <button 
                    type="submit" 
                    className="auth-primary-btn"
                    disabled={loginLoading}
                  >
                    {loginLoading ? 'Logging in...' : 'Login'}
                  </button>
                  
                  <div style={{ marginTop: '20px', textAlign: 'center' }}>
                    <p style={{ color: '#666', fontSize: '14px' }}>
                      Don't have an account?{' '}
                      <Link 
                        to="/signup" 
                        style={{ 
                          color: '#7c3aed', 
                          textDecoration: 'none',
                          fontWeight: '600',
                          cursor: 'pointer'
                        }}
                      >
                        Sign up here
                      </Link>
                    </p>
                  </div>
                </form>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

export default Login;
