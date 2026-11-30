import './App.css';
import { useEffect, useState } from 'react';
import API from './api';


import Login from './components/Login';
import ForgotPassword from './components/ForgotPassword';
import Dashboard from './components/Dashboard';
import Registration from './components/Registration';
import AdminLogin from './components/AdminLogin';
import AdminDashboard from './components/AdminDashboard';

function App() {
  const [showLogin, setShowLogin] = useState(false);
  const [showRegistration, setShowRegistration] = useState(false);
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);

  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(
    !!localStorage.getItem('adminToken')
  );

  const [isLoggedIn, setIsLoggedIn] = useState(
    !!localStorage.getItem('studentToken')
  );

  useEffect(() => {
    API.get('/products/all')
      .then((response) => {
        console.log('Backend connected successfully!');
        console.log(response.data);
      })
      .catch((error) => {
        console.log('Backend connection failed:', error.message);
      });
  }, []);

  const openLogin = () => {
    setShowLogin(!showLogin);
    setShowRegistration(false);
    setShowAdminLogin(false);
    setShowForgotPassword(false);
  };
  const openForgotPassword = () => {
    setShowLogin(false);
    setShowRegistration(false);
    setShowAdminLogin(false);
    setShowForgotPassword(true);
  };

  const openRegistration = () => {
    setShowRegistration(!showRegistration);
    setShowLogin(false);
    setShowAdminLogin(false);
  };

  const openAdminLogin = () => {
    setShowAdminLogin(!showAdminLogin);
    setShowLogin(false);
    setShowRegistration(false);
  };

  return (
    <div className="app">
      <nav className="navbar">
        <a href="#home" className="brand">
          <span className="brand-icon">C</span>
          <span>Campus<span className="brand-highlight">Mart</span></span>
        </a>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#products">Why CampusMart</a>
          <a href="#categories">Categories</a>
        </div>

        <div className="nav-actions">
          <button className="login-btn" onClick={openLogin}>
            {showLogin ? 'Close Login' : 'Login'}
          </button>

          <button className="register-btn" onClick={openRegistration}>
            Register
          </button>

          <button className="admin-btn" onClick={openAdminLogin}>
            Admin Login
          </button>
        </div>
      </nav>

      {isAdminLoggedIn ? (
        <AdminDashboard />
      ) : isLoggedIn ? (
        <Dashboard />
      ) : (
        <>
          {showLogin && <Login onForgotPassword={openForgotPassword} />}
          {showForgotPassword && <ForgotPassword />}
          {showRegistration && <Registration />}
          {showAdminLogin && <AdminLogin />}
        </>
      )}

      <main>
        <section className="hero" id="home">
          <div className="hero-content">
            <span className="hero-badge">
              <span className="badge-dot"></span>
              YOUR CAMPUS. YOUR MARKETPLACE.
            </span>

            <h1>
              Buy Smart.
              <br />
              <span>Sell Easy.</span>
              <br />
              Reuse More.
            </h1>

            <p className="hero-description">
              Find what you need and give your unused items a new home.
              Buy and sell second-hand products within your college community.
            </p>

            <a href="#categories" className="explore-btn">
              Explore Categories <span>→</span>
            </a>

            <p className="hero-note">
              A simple and convenient marketplace made for students.
            </p>
          </div>

          <div className="hero-visual">
            <div className="visual-glow"></div>

            <div className="market-card main-market-card">
              <div className="market-card-top">
                <span className="market-icon">🛍️</span>
                <span className="market-status">Student Marketplace</span>
              </div>

              <h3>Everything students need, in one place.</h3>

              <div className="market-items">
                <div className="market-item">
                  <span className="item-emoji">📚</span>
                  <div>
                    <strong>Books</strong>
                    <small>Study essentials</small>
                  </div>
                </div>

                <div className="market-item">
                  <span className="item-emoji">💻</span>
                  <div>
                    <strong>Electronics</strong>
                    <small>Useful gadgets</small>
                  </div>
                </div>

                <div className="market-item">
                  <span className="item-emoji">🎒</span>
                  <div>
                    <strong>Student essentials</strong>
                    <small>Everyday items</small>
                  </div>
                </div>
              </div>

              <div className="market-card-footer">
                <span>Buy • Sell • Reuse</span>
                <span className="footer-check">✓</span>
              </div>
            </div>

            <div className="floating-label floating-label-top">
              <span>♻️</span> Give items a second life
            </div>

            <div className="floating-label floating-label-bottom">
              <span>💙</span> Made for students
            </div>
          </div>
        </section>

        <section className="categories" id="categories">
          <div className="section-heading">
            <span className="section-eyebrow">EXPLORE THE MARKETPLACE</span>
            <h2>Find What You Need</h2>
            <p>Discover useful products shared by students in your college.</p>
          </div>

          <div className="home-category-list">
            <div className="home-category">
              <span className="category-icon">📚</span>
              <h3>Books</h3>
              <p>Textbooks and notes</p>
            </div>

            <div className="home-category">
              <span className="category-icon">💻</span>
              <h3>Electronics</h3>
              <p>Gadgets and devices</p>
            </div>

            <div className="home-category">
              <span className="category-icon">🧮</span>
              <h3>Calculators</h3>
              <p>Academic essentials</p>
            </div>

            <div className="home-category">
              <span className="category-icon">🎒</span>
              <h3>Accessories</h3>
              <p>Everyday student items</p>
            </div>
          </div>
        </section>

        <section className="why-campusmart" id="products">
          <span className="section-eyebrow">WHY CAMPUSMART?</span>
          <h2>A Smarter Way to Share</h2>
          <p>
            Save money, find useful second-hand products, and help give
            pre-owned items a second life within your college community.
          </p>

          <div className="benefit-list">
            <div className="benefit">
              <span>💰</span>
              <h3>Save Money</h3>
              <p>Find useful products at student-friendly prices.</p>
            </div>

            <div className="benefit">
              <span>🤝</span>
              <h3>Connect Students</h3>
              <p>Buy and sell directly within your college community.</p>
            </div>

            <div className="benefit">
              <span>♻️</span>
              <h3>Reuse More</h3>
              <p>Give your unused products a useful second life.</p>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <a href="#home" className="footer-brand">CampusMart</a>
        <p>Buy Smart. Sell Easy. Reuse More.</p>
        <span>© 2026 CampusMart. Made for students.</span>
      </footer>
    </div>
  );
}

export default App;