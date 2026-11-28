
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const API = "http://localhost:5000";

function HospitalDashboard() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    bloodGroup: "",
    units: 1,
    city: user?.city || "",
    urgency: "Medium"
  });

  // FETCH HOSPITAL REQUESTS
  const fetchRequests = async () => {
    try {
      setError("");

      const response = await axios.get(
        `${API}/api/requests/my-requests`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setRequests(response.data.requests || []);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load hospital requests."
      );

    } finally {
      setLoading(false);
    }
  };

  // CHECK LOGIN AND FETCH REQUESTS
  useEffect(() => {
    if (!token || !user || user.role !== "hospital") {
      navigate("/login");
      return;
    }

    fetchRequests();
  }, []);

  // HANDLE FORM INPUT
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  // CREATE BLOOD REQUEST
  const handleCreateRequest = async (e) => {
    e.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");

    try {
      const response = await axios.post(
        `${API}/api/requests/`,
        {
          ...form,
          units: Number(form.units)
        },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setMessage(
        response.data.message || "Blood request created successfully!"
      );

      setForm({
        bloodGroup: "",
        units: 1,
        city: user?.city || "",
        urgency: "Medium"
      });

      await fetchRequests();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to create blood request."
      );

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

        <button
          onClick={handleLogout}
          style={styles.logout}
        >
          Logout
        </button>
      </nav>

      <main style={styles.container}>

        <h1>Welcome, {user?.name || "Hospital"}!</h1>

        <p style={styles.subtitle}>
          Manage blood requirements and help save lives.
        </p>

        {/* DASHBOARD CARDS */}
        <div style={styles.cards}>

          <div style={styles.card}>
            <p>Account Type</p>
            <h2>Hospital</h2>
          </div>

          <div style={styles.card}>
            <p>Total Requests</p>
            <h2>{requests.length}</h2>
          </div>

          <div style={styles.card}>
            <p>Hospital Name</p>
            <h2>{user?.name || "Hospital"}</h2>
          </div>

        </div>

        {/* CREATE BLOOD REQUEST */}
        <section style={styles.section}>

          <h2>Create Blood Request</h2>

          <form
            onSubmit={handleCreateRequest}
            style={styles.form}
          >

            <label>Required Blood Group</label>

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
              ].map(group => (
                <option key={group} value={group}>
                  {group}
                </option>
              ))}

            </select>

            <label>Required Units</label>

            <input
              type="number"
              name="units"
              min="1"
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
              style={styles.createButton}
            >
              {saving
                ? "Creating..."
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

        {/* MY BLOOD REQUESTS */}
        <section style={styles.section}>

          <div style={styles.sectionHeader}>
            <h2>My Blood Requests</h2>

            <button
              onClick={fetchRequests}
              style={styles.refreshButton}
            >
              Refresh
            </button>
          </div>

          {loading && <p>Loading requests...</p>}

          {!loading && requests.length === 0 && (
            <p style={styles.empty}>
              You have not created any blood requests yet.
            </p>
          )}

          <div style={styles.requestGrid}>

            {requests.map(request => {

              const responses = request.responses || [];

              const accepted = responses.filter(
                response => response.status === "Accepted"
              );

              const rejected = responses.filter(
                response => response.status === "Rejected"
              );

              return (

                <div
                  key={request._id}
                  style={styles.requestCard}
                >

                  {/* REQUEST DETAILS */}
                  <h2 style={{ color: "#e63946" }}>
                    {request.bloodGroup}
                  </h2>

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
                    <strong>Total Responses:</strong>{" "}
                    {responses.length}
                  </p>

                  <div style={styles.responseSummary}>

                    <span style={styles.acceptedCount}>
                      Accepted: {accepted.length}
                    </span>

                    <span style={styles.rejectedCount}>
                      Rejected: {rejected.length}
                    </span>

                  </div>

                  {/* ACCEPTED DONORS */}
                  <div style={styles.donorSection}>

                    <h3 style={styles.acceptedHeading}>
                      Accepted Donors
                    </h3>

                    {accepted.length === 0 ? (
                      <p style={styles.noResponse}>
                        No donors have accepted yet.
                      </p>
                    ) : (

                      accepted.map((response, index) => {

                        const donor = response.donor;

                        return (
                          <div
                            key={response._id || index}
                            style={styles.donorCard}
                          >

                            <h4>
                              {donor?.name || "Donor"}
                            </h4>

                            <p>
                              <strong>Blood Group:</strong>{" "}
                              {donor?.bloodGroup || "Not provided"}
                            </p>

                            <p>
                              <strong>City:</strong>{" "}
                              {donor?.city || "Not provided"}
                            </p>

                            <p>
                              <strong>Phone:</strong>{" "}
                              {donor?.phone || "Not provided"}
                            </p>

                            {donor?.phone && (
                              <a
                                href={`tel:${donor.phone}`}
                                style={styles.callButton}
                              >
                                Call Donor
                              </a>
                            )}

                          </div>
                        );
                      })
                    )}

                  </div>

                  {/* REJECTED DONORS */}
                  <div style={styles.donorSection}>

                    <h3 style={styles.rejectedHeading}>
                      Rejected Responses
                    </h3>

                    {rejected.length === 0 ? (
                      <p style={styles.noResponse}>
                        No rejected responses.
                      </p>
                    ) : (

                      rejected.map((response, index) => (

                        <div
                          key={response._id || index}
                          style={styles.rejectedCard}
                        >
                          <p>
                            <strong>Donor:</strong>{" "}
                            {response.donor?.name || "Donor"}
                          </p>

                          <p>
                            <strong>Blood Group:</strong>{" "}
                            {response.donor?.bloodGroup || "Not provided"}
                          </p>

                          <p>
                            <strong>City:</strong>{" "}
                            {response.donor?.city || "Not provided"}
                          </p>

                          <span style={styles.rejectedBadge}>
                            Rejected
                          </span>
                        </div>

                      ))
                    )}

                  </div>

                </div>
              );
            })}

          </div>

        </section>

      </main>
    </div>
  );
}

// STYLES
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

  sectionHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "15px"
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

  createButton: {
    background: "#e63946",
    color: "#fff",
    border: "none",
    padding: "14px",
    borderRadius: "6px",
    cursor: "pointer",
    marginTop: "8px"
  },

  refreshButton: {
    background: "#222",
    color: "#fff",
    border: "none",
    padding: "10px 18px",
    borderRadius: "6px",
    cursor: "pointer"
  },

  success: {
    color: "green",
    marginTop: "12px"
  },

  error: {
    color: "red",
    marginTop: "12px"
  },

  empty: {
    marginTop: "18px",
    color: "#777"
  },

  requestGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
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

  status: {
    fontWeight: "bold",
    color: "#198754"
  },

  responseSummary: {
    display: "flex",
    flexWrap: "wrap",
    gap: "12px",
    marginTop: "12px"
  },

  acceptedCount: {
    color: "#198754",
    fontWeight: "bold"
  },

  rejectedCount: {
    color: "#e63946",
    fontWeight: "bold"
  },

  donorSection: {
    marginTop: "22px",
    borderTop: "1px solid #eee",
    paddingTop: "15px"
  },

  acceptedHeading: {
    color: "#198754",
    marginBottom: "12px"
  },

  rejectedHeading: {
    color: "#e63946",
    marginBottom: "12px"
  },

  donorCard: {
    background: "#f0faf4",
    border: "1px solid #c8ead5",
    padding: "15px",
    borderRadius: "8px",
    marginTop: "12px",
    lineHeight: "1.8"
  },

  rejectedCard: {
    background: "#fff5f5",
    border: "1px solid #f3d0d0",
    padding: "15px",
    borderRadius: "8px",
    marginTop: "12px",
    lineHeight: "1.8"
  },

  noResponse: {
    color: "#777",
    fontSize: "14px"
  },

  callButton: {
    display: "inline-block",
    background: "#198754",
    color: "#fff",
    textDecoration: "none",
    padding: "7px 15px",
    borderRadius: "5px",
    marginTop: "8px"
  },

  rejectedBadge: {
    display: "inline-block",
    color: "#e63946",
    fontWeight: "bold",
    marginTop: "8px"
  }

};

export default HospitalDashboard;
