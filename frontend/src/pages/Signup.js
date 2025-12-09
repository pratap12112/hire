import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import Header from '../components/Header';
import Footer from '../components/Footer';

// Django API base URL - Update this to match your Django backend
const API_BASE_URL = 'http://127.0.0.1:8000/api';

function Signup() {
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

  // Signup form state
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [businessEmail, setBusinessEmail] = useState('');
  const [role, setRole] = useState('');
  const [organizationName, setOrganizationName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [signupLoading, setSignupLoading] = useState(false);
  const [signupError, setSignupError] = useState('');
  const [signupSuccess, setSignupSuccess] = useState('');
  const [passwordError, setPasswordError] = useState('');

  // Handle Signup
  const handleSignup = async (e) => {
    e.preventDefault();
    setSignupError('');
    setSignupSuccess('');
    setPasswordError('');

    // Validate password confirmation
    if (password !== confirmPassword) {
      setPasswordError('Passwords do not match');
      return;
    }

    setSignupLoading(true);

    try {
      // Combine first name and last name for the name field
      const fullName = lastName ? `${firstName} ${lastName}`.trim() : firstName;

      await axios.post(`${API_BASE_URL}/register/`, {
        name: fullName,
        first_name: firstName,
        last_name: lastName,
        email: businessEmail,
        role: role,
        organization_name: organizationName,
        password: password,
      });

      // Success
      setSignupSuccess('Account created successfully! Redirecting to login...');
      // Clear form
      setFirstName('');
      setLastName('');
      setBusinessEmail('');
      setRole('');
      setOrganizationName('');
      setPassword('');
      setConfirmPassword('');
      
      // Redirect to login page after 2 seconds
      setTimeout(() => {
        navigate('/login');
      }, 2000);
      
    } catch (error) {
      // Handle error
      if (error.response) {
        // Server responded with error
        const errorData = error.response.data;
        if (errorData.email) {
          setSignupError(errorData.email[0]);
        } else if (errorData.password) {
          setSignupError(errorData.password[0]);
        } else if (errorData.first_name) {
          setSignupError(errorData.first_name[0]);
        } else if (errorData.role) {
          setSignupError(errorData.role[0]);
        } else if (errorData.organization_name) {
          setSignupError(errorData.organization_name[0]);
        } else {
          setSignupError(errorData.message || errorData.error || 'Registration failed. Please try again.');
        }
      } else if (error.request) {
        setSignupError('Unable to connect to server. Please check if Django backend is running.');
      } else {
        setSignupError('An error occurred. Please try again.');
      }
      console.error('Signup error:', error);
    } finally {
      setSignupLoading(false);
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

            <h2 className="auth-title" style={{ textAlign: 'center', marginTop: '2rem' }}>Create your account</h2>
            <p className="auth-subtitle" style={{ textAlign: 'center' }}>
              Sign up to manage assessments, view reports, and monitor candidate sessions.
            </p>

            <div style={{ marginTop: '2rem' }}>
              <h3 className="auth-column-title" style={{ textAlign: 'center', marginBottom: '1.5rem' }}>Sign up</h3>
                <form className="auth-form" onSubmit={handleSignup}>
                  {signupError && (
                    <div className="auth-error-message">{signupError}</div>
                  )}
                  {passwordError && (
                    <div className="auth-error-message">{passwordError}</div>
                  )}
                  {signupSuccess && (
                    <div className="auth-success-message">{signupSuccess}</div>
                  )}
                  
                  <label className="auth-label">
                    <span>First Name <span style={{ color: 'red' }}>*</span></span>
                    <input
                      type="text"
                      className="auth-input"
                      placeholder="First Name"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      required
                      disabled={signupLoading}
                    />
                  </label>

                  <label className="auth-label">
                    Last Name
                    <input
                      type="text"
                      className="auth-input"
                      placeholder="Last Name"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      disabled={signupLoading}
                    />
                  </label>

                  <label className="auth-label">
                    <span>Business Email <span style={{ color: 'red' }}>*</span></span>
                    <input
                      type="email"
                      className="auth-input"
                      placeholder="Business Email"
                      value={businessEmail}
                      onChange={(e) => setBusinessEmail(e.target.value)}
                      required
                      disabled={signupLoading}
                    />
                  </label>

                  <label className="auth-label">
                    <span>Role <span style={{ color: 'red' }}>*</span></span>
                    <select
                      className="auth-input"
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      required
                      disabled={signupLoading}
                      style={{
                        padding: '12px',
                        borderRadius: '8px',
                        border: '1px solid #ddd',
                        fontSize: '16px',
                        backgroundColor: signupLoading ? '#f5f5f5' : '#fff',
                        cursor: signupLoading ? 'not-allowed' : 'pointer'
                      }}
                    >
                      <option value="">Select your role</option>
                      <option value="recruiter">Recruiter</option>
                      <option value="hr_manager">HR Manager</option>
                      <option value="hiring_manager">Hiring Manager</option>
                      <option value="admin">Admin</option>
                      <option value="other">Other</option>
                    </select>
                  </label>

                  <label className="auth-label">
                    <span>Organization Name <span style={{ color: 'red' }}>*</span></span>
                    <input
                      type="text"
                      className="auth-input"
                      placeholder="Organization Name"
                      value={organizationName}
                      onChange={(e) => setOrganizationName(e.target.value)}
                      required
                      disabled={signupLoading}
                    />
                  </label>

                  <label className="auth-label">
                    <span>Password <span style={{ color: 'red' }}>*</span></span>
                    <input
                      type="password"
                      className="auth-input"
                      placeholder="Password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      disabled={signupLoading}
                    />
                  </label>

                  <label className="auth-label">
                    <span>Confirm Password <span style={{ color: 'red' }}>*</span></span>
                    <input
                      type="password"
                      className="auth-input"
                      placeholder="Confirm Password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                      disabled={signupLoading}
                    />
                  </label>

                  <button 
                    type="submit" 
                    className="auth-primary-btn"
                    disabled={signupLoading}
                    style={{
                      width: '100%',
                      padding: '14px',
                      fontSize: '16px',
                      fontWeight: '600',
                      textTransform: 'uppercase',
                      letterSpacing: '1px'
                    }}
                  >
                    {signupLoading ? 'Creating account...' : 'REGISTER'}
                  </button>
                  
                  <div style={{ marginTop: '20px', textAlign: 'center' }}>
                    <p style={{ color: '#666', fontSize: '14px' }}>
                      Already have an account?{' '}
                      <Link 
                        to="/login" 
                        style={{ 
                          color: '#7c3aed', 
                          textDecoration: 'none',
                          fontWeight: '600',
                          cursor: 'pointer'
                        }}
                      >
                        Login here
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

export default Signup;
