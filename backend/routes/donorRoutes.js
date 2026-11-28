
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const API = "https://life-link-project-1.onrender.com";

function DonorDashboard() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [user, setUser] = useState(() =>
    JSON.parse(localStorage.getItem("user") || "null")
  );

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [respondingId, setRespondingId] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    bloodGroup: user?.bloodGroup || "",
    city: user?.city || "",
    phone: user?.phone || "",
    address: user?.address || ""
  });

  const [available, setAvailable] = useState(
    user?.available ?? true
  );

  // FETCH AVAILABLE BLOOD REQUESTS
  const fetchRequests = async () => {
    try {
      setError("");

      const response = await axios.get(
        `${API}/api/requests/available`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = response.data;

      setRequests(
        Array.isArray(data)
          ? data
          : Array.isArray(data.requests)
            ? data.requests
            : []
      );
    } catch (err) {
      console.error("REQUEST ERROR:", err);
      setError(
        err.response?.data?.message ||
        "Unable to load blood requests."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token || !user) {
      navigate("/login");
      return;
    }

    fetchRequests();
  }, [token]);

  // HANDLE PROFILE INPUTS
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  // UPDATE USER LOCALLY
  const updateUserLocally = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem("user", JSON.stringify(updatedUser));

    setForm({
      bloodGroup: updatedUser.bloodGroup || "",
      city: updatedUser.city || "",
      phone: updatedUser.phone || "",
      address: updatedUser.address || ""
    });

    setAvailable(updatedUser.available ?? true);
  };

  // UPDATE PROFILE
  const handleProfileUpdate = async (e) => {
    e.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");

    try {
      const response = await axios.put(
        `${API}/api/donor/profile`,
        form,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (response.data.user) {
        updateUserLocally(response.data.user);
      }

      setMessage("Profile updated successfully!");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Profile update failed."
      );
    } finally {
      setSaving(false);
    }
  };

  // TOGGLE AVAILABILITY
  const handleAvailability = async () => {
    const newStatus = !available;

    setSaving(true);
    setMessage("");
    setError("");

    try {
      const response = await axios.put(
        `${API}/api/donor/profile`,
        { available: newStatus },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (response.data.user) {
        updateUserLocally(response.data.user);
      } else {
        setAvailable(newStatus);
      }

      setMessage("Availability updated successfully!");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Could not update availability."
      );
    } finally {
      setSaving(false);
    }
  };

  // ACCEPT OR REJECT REQUEST
  const handleRespond = async (requestId, status) => {
    setRespondingId(requestId);
    setMessage("");
    setError("");

    try {
      const response = await axios.post(
        `${API}/api/responses/${requestId}/respond`,
        { status },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setMessage(
        response.data.message ||
        `Request ${status.toLowerCase()} successfully.`
      );

      setRequests((prev) =>
        prev.filter((request) => request._id !== requestId)
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to submit your response."
      );
    } finally {
      setRespondingId("");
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
      <nav style={styles.navbar}>
        <h2 style={styles.logo}>
          Life<span style={{ color: "#e63946" }}>Link</span>
        </h2>

        <button onClick={handleLogout} style={styles.logout}>
          Logout
        </button>
      </nav>

      <main style={styles.container}>
        <h1>Welcome, {user?.name || "Donor"}!</h1>

        <p style={styles.subtitle}>
          Your contribution can help save someone's life.
        </p>

        {/* DASHBOARD CARDS */}
        <div style={styles.cards}>
          <div style={styles.card}>
            <p>Account Type</p>
            <h2>Donor</h2>
          </div>

          <div style={styles.card}>
            <p>Blood Group</p>
            <h2>{user?.bloodGroup || "Not added"}</h2>
          </div>

          <div style={styles.card}>
            <p>City</p>
            <h2>{user?.city || "Not added"}</h2>
          </div>
        </div>

        {/* AVAILABILITY */}
        <section style={styles.section}>
          <h2>Donation Availability</h2>

          <div style={styles.availabilityCard}>
            <div>
              <h3>
                {available
                  ? "Available for Donation"
                  : "Not Available"}
              </h3>

              <p style={styles.muted}>
                {available
                  ? "Hospitals can see your availability."
                  : "You are currently unavailable for donation."}
              </p>
            </div>

            <button
              onClick={handleAvailability}
              disabled={saving}
              style={{
                ...styles.toggle,
                background: available ? "#198754" : "#777",
                opacity: saving ? 0.6 : 1
              }}
            >
              {saving ? "Please wait..." : available ? "ON" : "OFF"}
            </button>
          </div>
        </section>

        {/* PROFILE */}
        <section style={styles.section}>
          <h2>Update Your Profile</h2>

          <form onSubmit={handleProfileUpdate} style={styles.form}>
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

            <label>City</label>
            <input
              name="city"
              value={form.city}
              onChange={handleChange}
              placeholder="Enter your city"
              style={styles.input}
              required
            />

            <label>Phone Number</label>
            <input
              name="phone"
              value={form.phone}
              onChange={handleChange}
              placeholder="Enter phone number"
              style={styles.input}
            />

            <label>Address</label>
            <input
              name="address"
              value={form.address}
              onChange={handleChange}
              placeholder="Enter your address"
              style={styles.input}
            />

            <button
              type="submit"
              disabled={saving}
              style={styles.save}
            >
              {saving ? "Saving..." : "Save Profile"}
            </button>
          </form>
        </section>

        {/* MESSAGES */}
        {message && <p style={styles.success}>{message}</p>}
        {error && <p style={styles.error}>{error}</p>}

        {/* BLOOD REQUESTS */}
        <section style={styles.section}>
          <div style={styles.headingRow}>
            <h2>Available Blood Requests</h2>

            <button
              onClick={fetchRequests}
              disabled={loading}
              style={styles.refresh}
            >
              Refresh
            </button>
          </div>

          {loading && <p>Loading requests...</p>}

          {!loading && requests.length === 0 && (
            <p style={styles.muted}>
              No blood requests available right now.
            </p>
          )}

          <div style={styles.requestGrid}>
            {requests.map((request) => (
              <div key={request._id} style={styles.requestCard}>
                <h3 style={{ color: "#e63946" }}>
                  {request.bloodGroup}
                </h3>

                <p>
                  <strong>Hospital:</strong>{" "}
                  {request.hospital?.name || "Hospital"}
                </p>

                <p>
                  <strong>City:</strong> {request.city || "Not specified"}
                </p>

                <p>
                  <strong>Units:</strong> {request.units}
                </p>

                <p>
                  <strong>Urgency:</strong> {request.urgency}
                </p>

                <div style={styles.responseButtons}>
                  <button
                    onClick={() =>
                      handleRespond(request._id, "Accepted")
                    }
                    disabled={respondingId === request._id}
                    style={styles.acceptButton}
                  >
                    {respondingId === request._id
                      ? "Please wait..."
                      : "Accept"}
                  </button>

                  <button
                    onClick={() =>
                      handleRespond(request._id, "Rejected")
                    }
                    disabled={respondingId === request._id}
                    style={styles.rejectButton}
                  >
                    Reject
                  </button>
                </div>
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

  muted: {
    color: "#777",
    marginTop: "8px"
  },

  cards: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "20px",
    marginTop: "30px"
  },

  card: {
    background: "#fff",
    padding: "25px",
    borderRadius: "12px",
    boxShadow: "0 3px 12px rgba(0,0,0,0.05)"
  },

  section: {
    marginTop: "40px"
  },

  availabilityCard: {
    background: "#fff",
    padding: "25px",
    borderRadius: "12px",
    marginTop: "18px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "15px",
    flexWrap: "wrap"
  },

  toggle: {
    color: "#fff",
    border: "none",
    padding: "12px 25px",
    borderRadius: "7px",
    cursor: "pointer",
    fontWeight: "bold"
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
    fontSize: "15px"
  },

  save: {
    background: "#e63946",
    color: "#fff",
    border: "none",
    padding: "13px",
    borderRadius: "6px",
    cursor: "pointer",
    marginTop: "8px"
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
    gap: "15px",
    flexWrap: "wrap"
  },

  refresh: {
    background: "#333",
    color: "#fff",
    border: "none",
    padding: "10px 18px",
    borderRadius: "6px",
    cursor: "pointer"
  },

  requestGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
    gap: "20px",
    marginTop: "20px"
  },

  requestCard: {
    background: "#fff",
    padding: "22px",
    borderRadius: "10px",
    boxShadow: "0 3px 12px rgba(0,0,0,0.05)",
    lineHeight: "2"
  },

  responseButtons: {
    display: "flex",
    gap: "10px",
    marginTop: "15px"
  },

  acceptButton: {
    background: "#198754",
    color: "#fff",
    border: "none",
    padding: "10px 20px",
    borderRadius: "6px",
    cursor: "pointer"
  },

  rejectButton: {
    background: "#e63946",
    color: "#fff",
    border: "none",
    padding: "10px 20px",
    borderRadius: "6px",
    cursor: "pointer"
  }
};

export default DonorDashboard;
