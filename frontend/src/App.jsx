
import "./App.css";
import { Routes, Route, useNavigate } from "react-router-dom";

import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import DonorDashboard from "./pages/DonorDashboard.jsx";
import HospitalDashboard from "./pages/HospitalDashboard.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";

function Home() {
  return (
    <div className="app">
      <nav className="navbar">
        <a href="#home" className="logo">
          <span className="logo-icon">✚</span>
          Life<span>Link</span>
        </a>

        <div className="nav-links">
          <a className="active" href="#home">Home</a>
          <a href="#about">About</a>
          <a href="#how">How It Works</a>
          <a href="#contact">Contact</a>
        </div>

        <a href="/login" className="login-btn">Login ↗</a>
      </nav>

      <section className="hero" id="home">
        <div className="hero-content">
          <p className="eyebrow">GIVE BLOOD. SAVE LIVES.</p>

          <h1>
            Your Blood Can Be
            <span> Someone's Lifeline.</span>
          </h1>

          <p className="description">
            Connect blood donors with people in need.
            Every donation matters. Every life counts.
          </p>

          <div className="hero-buttons">
            <a href="/register" className="primary-btn">
              ♥ &nbsp; Become a Donor →
            </a>
            <a href="/login" className="secondary-btn">
              🩸 &nbsp; Request Blood
            </a>
          </div>

          <div className="stats">
            <div className="stat">
              <span className="stat-icon">♟</span>
              <div><h2>100+</h2><p>Donors</p></div>
            </div>

            <div className="stat">
              <span className="stat-icon">♥</span>
              <div><h2>50+</h2><p>Lives Saved</p></div>
            </div>

            <div className="stat">
              <span className="stat-icon">◷</span>
              <div><h2>24/7</h2><p>Support</p></div>
            </div>
          </div>
        </div>

        <div className="hero-visual">
          <div className="image-label">
            <span>♥</span>
            <div>
              <strong>Be a Hero</strong>
              <p>Your donation saves lives</p>
            </div>
          </div>
        </div>
      </section>

      <section className="about" id="about">
        <p className="eyebrow">ABOUT LIFELINK</p>
        <h2>Connecting Hearts, <span>Saving Lives.</span></h2>

        <p className="about-description">
          LifeLink is a blood donation management platform that connects
          donors, hospitals and administrators through one simple system.
        </p>

        <div className="feature-grid" id="how">
          <div className="feature-card">
            <span className="feature-icon">🩸</span>
            <div>
              <h3>Donate Blood</h3>
              <p>Be the reason for someone's smile.</p>
            </div>
          </div>

          <div className="feature-card">
            <span className="feature-icon">🏥</span>
            <div>
              <h3>Request Blood</h3>
              <p>Get help when you need it.</p>
            </div>
          </div>

          <div className="feature-card">
            <span className="feature-icon">🛡️</span>
            <div>
              <h3>Trusted & Secure</h3>
              <p>Your safety is our priority.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="how-section">
        <p className="eyebrow">HOW IT WORKS</p>
        <h2>Saving Lives Is Just 3 Steps Away.</h2>

        <p className="section-subtitle">
          A simple process that connects people who can help
          with people who need help.
        </p>

        <div className="steps-grid">
          <div className="step-card">
            <span>01</span>
            <div className="step-icon">👤</div>
            <h3>Create Your Account</h3>
            <p>Register as a blood donor or hospital on LifeLink.</p>
          </div>

          <div className="step-card">
            <span>02</span>
            <div className="step-icon">🔍</div>
            <h3>Find a Match</h3>
            <p>Search for available donors by blood group and city.</p>
          </div>

          <div className="step-card">
            <span>03</span>
            <div className="step-icon">❤️</div>
            <h3>Save a Life</h3>
            <p>Connect with donors and help someone in need.</p>
          </div>
        </div>
      </section>

      <section className="blood-section">
        <p className="eyebrow">BLOOD GROUPS</p>
        <h2>Every Blood Group Matters.</h2>

        <p className="section-subtitle">
          Explore the different blood groups and help make
          a difference.
        </p>

        <div className="blood-grid">
          {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map(
            (group) => (
              <div className="blood-card" key={group}>
                <span>🩸</span>
                <h3>{group}</h3>
                <p>Blood Group</p>
              </div>
            )
          )}
        </div>
      </section>

      <section className="emergency-section">
        <div>
          <p>EVERY SECOND COUNTS</p>
          <h2>Someone's Life May Depend On Your Donation.</h2>
          <span>Be a donor. Be someone's hope. Join LifeLink today.</span>
        </div>

        <a href="/register" className="emergency-btn">
          Join LifeLink →
        </a>
      </section>

      <footer id="contact">
        <h2>Life<span>Link</span></h2>
        <p>Donate Blood. Save Lives. Make a Difference.</p>
        <small>© 2026 LifeLink. All rights reserved.</small>
      </footer>
    </div>
  );
}

function TemporaryAdminDashboard() {
  const navigate = useNavigate();

  let user = {};

  try {
    user = JSON.parse(localStorage.getItem("user") || "{}");
  } catch {
    user = {};
  }

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h2 className="auth-logo">
          Life<span>Link</span>
        </h2>

        <p className="eyebrow">ADMIN DASHBOARD</p>
        <h1>Welcome, {user.name || "Admin"}!</h1>

        <p className="auth-subtitle">
          You are logged in successfully.
        </p>

        <p>
          Account Type: <strong>{user.role || "Unknown"}</strong>
        </p>

        <button
          type="button"
          className="auth-submit"
          onClick={logout}
        >
          Logout
        </button>
      </div>
    </div>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route
        path="/donor-dashboard"
        element={<DonorDashboard />}
      />

      <Route
        path="/hospital-dashboard"
        element={<HospitalDashboard />}
      />

     <Route 
       path="/admin-dashboard"
       element={<AdminDashboard />} />

      <Route
        path="*"
        element={<h1>404 - Page Not Found</h1>}
      />
    </Routes>
  );
}

export default App;
