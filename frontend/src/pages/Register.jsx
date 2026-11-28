
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import "../App.css";

function Register() {
  const navigate = useNavigate();

  const [role, setRole] = useState("donor");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");
  const [city, setCity] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleRegister = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const response = await axios.post(
        "http://localhost:5000/api/auth/register",
        {
          name: name.trim(),
          email: email.trim().toLowerCase(),
          password,
          role,
          bloodGroup: role === "donor" ? bloodGroup : "",
          city: city.trim()
        }
      );

      setSuccess(response.data.message || "Registration successful!");

      // Clear form after successful registration
      setName("");
      setEmail("");
      setPassword("");
      setBloodGroup("");
      setCity("");

      setTimeout(() => {
        navigate("/login");
      }, 1500);

    } catch (err) {
      console.error("REGISTRATION ERROR:", err);

      setError(
        err.response?.data?.message ||
        "Registration failed. Please try again."
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <h1 style={{ color: "red" }}>REGISTRATION PAGE TEST</h1>
      <div className="auth-card">

        <Link to="/" className="auth-logo">
          Life<span>Link</span>
        </Link>

        <p className="eyebrow">JOIN OUR COMMUNITY</p>

        <h1>Create your account</h1>

        <p className="auth-subtitle">
          Join LifeLink and become a part of something meaningful.
        </p>

        <form onSubmit={handleRegister}>

          <label>Register as</label>

          <select
            value={role}
            onChange={(e) => {
              setRole(e.target.value);
              setBloodGroup("");
            }}
          >
            <option value="donor">Blood Donor</option>
            <option value="hospital">Hospital</option>
          </select>

          <label>Full Name / Hospital Name</label>

          <input
            type="text"
            placeholder="Enter your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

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
            placeholder="Create a password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={6}
            required
          />

          {role === "donor" && (
            <>
              <label>Blood Group</label>

              <select
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value)}
                required
              >
                <option value="">Select Blood Group</option>
                <option value="A+">A+</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B-">B-</option>
                <option value="AB+">AB+</option>
                <option value="AB-">AB-</option>
                <option value="O+">O+</option>
                <option value="O-">O-</option>
              </select>
            </>
          )}

          <label>City</label>

          <input
            type="text"
            placeholder="Enter your city"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            required
          />

          {error && (
            <p style={{ color: "#d62839", marginBottom: "15px" }}>
              {error}
            </p>
          )}

          {success && (
            <p style={{ color: "green", marginBottom: "15px" }}>
              {success}
            </p>
          )}

          <button
            type="submit"
            className="auth-submit"
            disabled={loading}
          >
            {loading ? "Creating Account..." : "Create Account →"}
          </button>

        </form>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Login</Link>
        </p>

        <Link to="/" className="back-home">
          ← Back to Home
        </Link>

      </div>
    </div>
  );
}

export default Register;
