
import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const API = "https://life-link-project-1.onrender.com";

function HospitalDashboard() {
  const navigate = useNavigate();

  const token = localStorage.getItem("token");

  const [user] = useState(() =>
    JSON.parse(localStorage.getItem("user") || "null")
  );

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [form, setForm] = useState({
    bloodGroup: "",
    units: 1,
    city: user?.city || "",
    urgency: "Medium"
  });

  // CHECK LOGIN
  useEffect(() => {
    if (!token || !user || user.role !== "hospital") {
      navigate("/login");
    }
  }, [token, user, navigate]);

  // FETCH HOSPITAL REQUESTS
  const fetchRequests = useCallback(async () => {
    if (!token || user?.role !== "hospital") return;

    setLoading(true);
    setError("");

    try {
      const response = await axios.get(
        `${API}/api/requests/my-requests`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setRequests(
        Array.isArray(response.data.requests)
          ? response.data.requests
          : []
      );
    } catch (err) {
      console.error("FETCH REQUEST ERROR:", err);
      console.error("SERVER RESPONSE:", err.response?.data);

      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to load requests."
      );
    } finally {
      setLoading(false);
    }
  }, [token, user]);

  useEffect(() => {
    if (token && user?.role === "hospital") {
      fetchRequests();
    }
  }, [token, user, fetchRequests]);

  // HANDLE INPUT
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  // CREATE BLOOD REQUEST
  const handleSubmit = async (e) => {
    e.preventDefault();

    setSaving(true);
    setError("");
    setMessage("");

    if (!form.bloodGroup || !form.city.trim()) {
      setError("Please fill all required fields.");
      setSaving(false);
      return;
    }

    const units = Number(form.units);

    if (!Number.isInteger(units) || units < 1) {
      setError("Enter a valid number of units.");
      setSaving(false);
      return;
    }

    try {
      const response = await axios.post(
        `${API}/api/requests`,
        {
          bloodGroup: form.bloodGroup,
          units,
          city: form.city.trim(),
          urgency: form.urgency
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          }
        }
      );

      setMessage(
        response.data.message ||
        "Blood request created successfully!"
      );

      setForm({
        bloodGroup: "",
        units: 1,
        city: user?.city || "",
        urgency: "Medium"
      });

      await fetchRequests();

    } catch (err) {
      console.error("CREATE REQUEST ERROR:", err);
      console.error("SERVER RESPONSE:", err.response?.data);
      console.error("STATUS CODE:", err.response?.status);

      const errorMessage =
        err.response?.data?.message ||
        err.message ||
        "Unknown error occurred.";

      setError(errorMessage);
      alert(errorMessage);

    } finally {
      setSaving(false);
    }
  };

  // LOGOUT
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div style={styles.page}>

      {/* NAVBAR */}
      <nav style={styles.navbar}>
        <h2 style={styles.logo}>
          Life<span style={{ color: "#e63946" }}>Link</span>
        </h2>

        <div style={styles.navRight}>
          <span style={styles.hospitalName}>
            {user?.name || "Hospital"}
          </span>

          <button
            onClick={handleLogout}
            style={styles.logout}
          >
            Logout
          </button>
        </div>
      </nav>

      <main style={styles.container}>

        <h1>Hospital Dashboard</h1>

        <p style={styles.subtitle}>
          Manage blood requirements and help save lives.
        </p>

        {/* HOSPITAL INFORMATION */}
        <section style={styles.infoCard}>
          <h2>Welcome, {user?.name || "Hospital"}!</h2>

          <p>
            <strong>Account Type:</strong> Hospital
          </p>

          <p>
            <strong>City:</strong> {user?.city || "Not added"}
          </p>

          <p>
            <strong>Total Requests:</strong> {requests.length}
          </p>
        </section>

        {/* CREATE REQUEST */}
        <section style={styles.section}>
          <h2>Create Blood Request</h2>

          <form
            onSubmit={handleSubmit}
            style={styles.form}
          >
            <label>Blood Group</label>

            <select
              name="bloodGroup"
              value={form.bloodGroup}
              onChange={handleChange}
              style={styles.input}
              required
            >
              <option value="">Select Blood Group</option>

              {[
                "A+", "A-", "B+", "B-",
                "AB+", "AB-", "O+", "O-"
              ].map((group) => (
                <option key={group} value={group}>
                  {group}
                </option>
              ))}
            </select>

            <label>Number of Units</label>

            <input
              type="number"
              name="units"
              min="1"
              step="1"
              value={form.units}
              onChange={handleChange}
              style={styles.input}
              required
            />

            <label>City</label>

            <input
              type="text"
              name="city"
              value={form.city}
              onChange={handleChange}
              placeholder="Enter city"
              style={styles.input}
              required
            />

            <label>Urgency</label>

            <select
              name="urgency"
              value={form.urgency}
              onChange={handleChange}
              style={styles.input}
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
              <option value="Critical">Critical</option>
            </select>

            <button
              type="submit"
              disabled={saving}
              style={{
                ...styles.submit,
                opacity: saving ? 0.6 : 1
              }}
            >
              {saving
                ? "Creating Request..."
                : "Create Blood Request"}
            </button>
          </form>

          {message && (
            <p style={styles.success}>{message}</p>
          )}

          {error && (
            <p style={styles.error}>{error}</p>
          )}
        </section>

        {/* MY REQUESTS */}
        <section style={styles.section}>

          <div style={styles.headingRow}>
            <h2>My Blood Requests</h2>

            <button
              onClick={fetchRequests}
              disabled={loading}
              style={styles.refresh}
            >
              {loading ? "Loading..." : "Refresh"}
            </button>
          </div>

          {loading && <p>Loading your requests...</p>}

          {!loading && requests.length === 0 && (
            <p style={styles.empty}>
              No blood requests created yet.
            </p>
          )}

          <div style={styles.requestGrid}>
            {requests.map((request) => (
              <div
                key={request._id}
                style={styles.requestCard}
              >
                <h3 style={styles.bloodGroup}>
                  {request.bloodGroup}
                </h3>

                <p>
                  <strong>Units:</strong> {request.units}
                </p>

                <p>
                  <strong>City:</strong> {request.city}
                </p>

                <p>
                  <strong>Urgency:</strong> {request.urgency}
                </p>

                <p>
                  <strong>Status:</strong>{" "}
                  <span style={styles.status}>
                    {request.status || "Pending"}
                  </span>
                </p>

                <p>
                  <strong>Donor Responses:</strong>{" "}
                  {request.responses?.length || 0}
                </p>

                {request.responses?.length > 0 && (
                  <div style={styles.responses}>
                    <h4>Responses</h4>

                    {request.responses.map((response, index) => (
                      <div key={response._id || index}>
                        <p>
                          <strong>
                            {response.donor?.name || "Donor"}
                          </strong>
                        </p>

                        <p>
                          Blood Group:{" "}
                          {response.donor?.bloodGroup || "N/A"}
                        </p>

                        <p>
                          City: {response.donor?.city || "N/A"}
                        </p>

                        <p>
                          Phone: {response.donor?.phone || "N/A"}
                        </p>

                        <p>
                          Response: {response.status}
                        </p>

                        {index !== request.responses.length - 1 && (
                          <hr />
                        )}
                      </div>
                    ))}
                  </div>
                )}

                <p style={styles.date}>
                  Created:{" "}
                  {request.createdAt
                    ? new Date(request.createdAt).toLocaleDateString()
                    : "N/A"}
                </p>
              </div>
            ))}
          </div>

        </section>
      </main>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#f5f6fa",
    fontFamily: "Arial, sans-serif"
  },

  navbar: {
    background: "#fff",
    padding: "18px 7%",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    boxShadow: "0 2px 10px rgba(0,0,0,0.06)"
  },

  logo: {
    fontSize: "26px",
    color: "#222"
  },

  navRight: {
    display: "flex",
    alignItems: "center",
    gap: "18px"
  },

  hospitalName: {
    color: "#555",
    fontWeight: "bold"
  },

  logout: {
    background: "#e63946",
    color: "#fff",
    border: "none",
    padding: "10px 22px",
    borderRadius: "6px",
    cursor: "pointer"
  },

  container: {
    maxWidth: "1100px",
    margin: "40px auto",
    padding: "0 20px"
  },

  subtitle: {
    color: "#777",
    marginTop: "10px"
  },

  infoCard: {
    background: "#fff",
    padding: "25px",
    borderRadius: "12px",
    marginTop: "30px",
    boxShadow: "0 3px 12px rgba(0,0,0,0.05)"
  },

  section: {
    marginTop: "40px"
  },

  form: {
    background: "#fff",
    padding: "25px",
    borderRadius: "12px",
    marginTop: "18px",
    display: "flex",
    flexDirection: "column",
    gap: "12px"
  },

  input: {
    padding: "12px",
    border: "1px solid #ddd",
    borderRadius: "6px",
    fontSize: "15px",
    width: "100%",
    boxSizing: "border-box"
  },

  submit: {
    background: "#e63946",
    color: "#fff",
    border: "none",
    padding: "14px",
    borderRadius: "6px",
    cursor: "pointer",
    marginTop: "10px",
    fontWeight: "bold"
  },

  success: {
    color: "green",
    marginTop: "12px"
  },

  error: {
    color: "red",
    marginTop: "12px"
  },

  headingRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "15px"
  },

  refresh: {
    background: "#333",
    color: "#fff",
    border: "none",
    padding: "10px 18px",
    borderRadius: "6px",
    cursor: "pointer"
  },

  empty: {
    color: "#777",
    marginTop: "20px"
  },

  requestGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
    gap: "20px",
    marginTop: "20px"
  },

  requestCard: {
    background: "#fff",
    padding: "22px",
    borderRadius: "10px",
    boxShadow: "0 3px 12px rgba(0,0,0,0.05)",
    lineHeight: "1.8"
  },

  bloodGroup: {
    color: "#e63946",
    fontSize: "25px"
  },

  status: {
    color: "#198754",
    fontWeight: "bold"
  },

  responses: {
    background: "#f8f8f8",
    padding: "12px",
    borderRadius: "8px",
    marginTop: "15px"
  },

  date: {
    color: "#888",
    fontSize: "13px",
    marginTop: "15px"
  }
};

export default HospitalDashboard;
