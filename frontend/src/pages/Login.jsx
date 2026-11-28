
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import "../App.css";

function Login() {
  const navigate = useNavigate();

  const [role, setRole] = useState("donor");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await axios.post(
        "http://localhost:5000/api/auth/login",
        { email, password }
      );

      const user = response.data.user;

      if (user.role !== role) {
        setError("Please select the correct account type.");
        setLoading(false);
        return;
      }

      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(user));

      if (user.role === "donor") {
        navigate("/donor-dashboard");
      } else if (user.role === "hospital") {
        navigate("/hospital-dashboard");
      } else {
        navigate("/admin-dashboard");
      }

    } catch (err) {
      setError(
        err.response?.data?.message || "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

return (
  <div className="auth-page">
    <h1 style={{ color: "red" }}>LOGIN PAGE TEST</h1>
      <div className="auth-card">
        <Link to="/" className="auth-logo">
          Life<span>Link</span>
        </Link>

        <p className="eyebrow">WELCOME BACK</p>
        <h1>Login to your account</h1>
        <p className="auth-subtitle">
          Access your LifeLink account and make a difference.
        </p>

        <form onSubmit={handleLogin}>
          <label>Login as</label>
          <select value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="donor">Blood Donor</option>
            <option value="hospital">Hospital</option>
            <option value="admin">Administrator</option>
          </select>

          <label>Email Address</label>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {error && (
            <p style={{ color: "#d62839", marginBottom: "15px" }}>
              {error}
            </p>
          )}

          <button type="submit" className="auth-submit" disabled={loading}>
            {loading ? "Logging in..." : "Login to LifeLink →"}
          </button>
        </form>

        <p className="auth-switch">
          Don't have an account? <Link to="/register">Register Now</Link>
        </p>

        <Link to="/" className="back-home">← Back to Home</Link>
      </div>
    </div>
  );
}

export default Login;
