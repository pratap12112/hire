import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import './App.css';

function App() {
  const [showCookieBanner, setShowCookieBanner] = useState(false);

  useEffect(() => {
    // Cookie consent
    if (!localStorage.getItem('cookie_consent')) {
      setTimeout(() => {
        setShowCookieBanner(true);
      }, 2000);
    }
  }, []);

  const handleCookieConsent = (consent) => {
    localStorage.setItem('cookie_consent', consent);
    setShowCookieBanner(false);
  };

  return (
    <BrowserRouter>
    <div className="App">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
        </Routes>

      {/* Cookie Consent Banner */}
      <div
        id="cookie-banner"
        style={{
          transform: showCookieBanner ? 'translateY(0)' : 'translateY(100%)',
        }}
      >
        <div className="cookie-content">
          <p className="cookie-text">
            We use cookies to enhance your experience. By continuing to visit
            this site you agree to our use of cookies.
          </p>
          <div className="cookie-buttons">
            <button
              onClick={() => handleCookieConsent('accepted')}
              className="cookie-btn cookie-accept-btn"
            >
              Accept
            </button>
            <button
              onClick={() => handleCookieConsent('declined')}
              className="cookie-btn cookie-decline-btn"
            >
              Decline
            </button>
          </div>
        </div>
      </div>
    </div>
    </BrowserRouter>
  );
}

export default App;
