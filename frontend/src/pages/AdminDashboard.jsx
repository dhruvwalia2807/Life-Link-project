
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const API = "http://https://life-link-project-1.onrender.com/api/admin";

function AdminDashboard() {
    const navigate = useNavigate();

    const [stats, setStats] = useState({});
    const [donors, setDonors] = useState([]);
    const [hospitals, setHospitals] = useState([]);
    const [requests, setRequests] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [activeTab, setActiveTab] = useState("donors");

    const [actionMessage, setActionMessage] = useState("");
    const [actionLoading, setActionLoading] = useState("");

    const token = localStorage.getItem("token");

    const headers = {
        Authorization: `Bearer ${token}`
    };

    // FETCH ALL ADMIN DATA
    const fetchData = async () => {
        try {
            setError("");

            const [
                dashboardRes,
                donorsRes,
                hospitalsRes,
                requestsRes
            ] = await Promise.all([
                axios.get(`${API}/dashboard`, { headers }),
                axios.get(`${API}/donors`, { headers }),
                axios.get(`${API}/hospitals`, { headers }),
                axios.get(`${API}/requests`, { headers })
            ]);

            setStats(dashboardRes.data.statistics);
            setDonors(donorsRes.data.donors);
            setHospitals(hospitalsRes.data.hospitals);
            setRequests(requestsRes.data.requests);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load admin data"
            );
        } finally {
            setLoading(false);
        }
    };

    // MARK REQUEST AS COMPLETED
    const handleCompleteRequest = async (requestId) => {
        const confirmComplete = window.confirm(
            "Are you sure you want to mark this blood request as completed?"
        );

        if (!confirmComplete) return;

        try {
            setActionLoading(requestId);
            setActionMessage("");
            setError("");

            const response = await axios.patch(
                `${API}/requests/${requestId}/status`,
                { status: "Completed" },
                { headers }
            );

            setActionMessage(response.data.message);

            await fetchData();

        } catch (err) {
            setActionMessage(
                err.response?.data?.message ||
                "Unable to update request status"
            );
        } finally {
            setActionLoading("");
        }
    };

    // INITIAL LOAD
    useEffect(() => {
        if (!token) {
            navigate("/login");
            return;
        }

        fetchData();
    }, [navigate]);

    // LOGOUT
    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
    };

    // STATISTICS CARDS
    const cards = [
        { title: "Total Donors", value: stats.totalDonors, icon: "🩸" },
        { title: "Total Hospitals", value: stats.totalHospitals, icon: "🏥" },
        { title: "Total Requests", value: stats.totalRequests, icon: "📋" },
        { title: "Pending Requests", value: stats.pendingRequests, icon: "⏳" },
        { title: "Completed Requests", value: stats.completedRequests, icon: "✅" }
    ];

    // MANAGEMENT TABS
    const tabs = [
        { id: "donors", label: "Donors", count: donors.length },
        { id: "hospitals", label: "Hospitals", count: hospitals.length },
        { id: "requests", label: "Blood Requests", count: requests.length }
    ];

    const tableCell = {
        padding: "14px",
        borderBottom: "1px solid #eee",
        textAlign: "left",
        fontSize: "13px"
    };

    const tableHeader = {
        ...tableCell,
        background: "#f8f9fc",
        color: "#555",
        fontWeight: "bold",
        whiteSpace: "nowrap"
    };

    // STATUS BADGES
    const badge = (value) => ({
        display: "inline-block",
        padding: "5px 10px",
        borderRadius: "20px",
        fontSize: "12px",
        fontWeight: "bold",
        background:
            value === "Accepted" || value === "Completed" || value === true
                ? "#dcfce7"
                : value === "Critical" || value === "Rejected" || value === false
                ? "#fee2e2"
                : "#fef3c7",
        color:
            value === "Accepted" || value === "Completed" || value === true
                ? "#166534"
                : value === "Critical" || value === "Rejected" || value === false
                ? "#b91c1c"
                : "#92400e"
    });

    return (
        <div style={styles.page}>

            {/* NAVBAR */}
            <nav style={styles.navbar}>
                <h2 style={styles.logo}>
                    Life<span style={{ color: "#e63946" }}>Link</span>
                    <small style={styles.adminLabel}> ADMIN PANEL</small>
                </h2>

                <button onClick={handleLogout} style={styles.logout}>
                    Logout
                </button>
            </nav>

            <main style={styles.container}>

                {/* HEADING */}
                <div style={styles.heading}>
                    <div>
                        <h1>Admin Dashboard</h1>
                        <p>Manage donors, hospitals and blood requests.</p>
                    </div>

                    <button onClick={fetchData} style={styles.refresh}>
                        ↻ Refresh Data
                    </button>
                </div>

                {loading ? (
                    <p style={styles.message}>Loading dashboard...</p>
                ) : error ? (
                    <div style={styles.error}>{error}</div>
                ) : (
                    <>

                        {/* STATISTICS */}
                        <h2 style={styles.sectionTitle}>
                            Platform Statistics
                        </h2>

                        <div style={styles.grid}>
                            {cards.map((card) => (
                                <div style={styles.card} key={card.title}>
                                    <span style={styles.icon}>{card.icon}</span>
                                    <h2>{card.value ?? 0}</h2>
                                    <p>{card.title}</p>
                                </div>
                            ))}
                        </div>

                        {/* MANAGEMENT CENTER */}
                        <section style={styles.management}>

                            <h2 style={styles.sectionTitle}>
                                Management Center
                            </h2>

                            <div style={styles.tabs}>
                                {tabs.map((tab) => (
                                    <button
                                        key={tab.id}
                                        onClick={() => setActiveTab(tab.id)}
                                        style={{
                                            ...styles.tab,
                                            ...(activeTab === tab.id
                                                ? styles.activeTab
                                                : {})
                                        }}
                                    >
                                        {tab.label} ({tab.count})
                                    </button>
                                ))}
                            </div>

                            {/* ACTION MESSAGE */}
                            {actionMessage && (
                                <div style={styles.successMessage}>
                                    {actionMessage}
                                </div>
                            )}

                            <div style={styles.tableWrapper}>

                                {/* DONORS TABLE */}
                                {activeTab === "donors" && (
                                    <table style={styles.table}>
                                        <thead>
                                            <tr>
                                                <th style={tableHeader}>Name</th>
                                                <th style={tableHeader}>Email</th>
                                                <th style={tableHeader}>Blood Group</th>
                                                <th style={tableHeader}>City</th>
                                                <th style={tableHeader}>Phone</th>
                                                <th style={tableHeader}>Availability</th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {donors.map((donor) => (
                                                <tr key={donor._id}>
                                                    <td style={tableCell}>{donor.name}</td>
                                                    <td style={tableCell}>{donor.email}</td>
                                                    <td style={tableCell}>
                                                        <strong>{donor.bloodGroup || "Not set"}</strong>
                                                    </td>
                                                    <td style={tableCell}>{donor.city || "Not set"}</td>
                                                    <td style={tableCell}>{donor.phone || "Not set"}</td>
                                                    <td style={tableCell}>
                                                        <span style={badge(donor.available)}>
                                                            {donor.available ? "Available" : "Unavailable"}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                )}

                                {/* HOSPITALS TABLE */}
                                {activeTab === "hospitals" && (
                                    <table style={styles.table}>
                                        <thead>
                                            <tr>
                                                <th style={tableHeader}>Hospital Name</th>
                                                <th style={tableHeader}>Email</th>
                                                <th style={tableHeader}>City</th>
                                                <th style={tableHeader}>Phone</th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {hospitals.map((hospital) => (
                                                <tr key={hospital._id}>
                                                    <td style={tableCell}>{hospital.name}</td>
                                                    <td style={tableCell}>{hospital.email}</td>
                                                    <td style={tableCell}>{hospital.city || "Not set"}</td>
                                                    <td style={tableCell}>{hospital.phone || "Not set"}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                )}

                                {/* BLOOD REQUESTS TABLE */}
                                {activeTab === "requests" && (
                                    <table style={styles.table}>
                                        <thead>
                                            <tr>
                                                <th style={tableHeader}>Hospital</th>
                                                <th style={tableHeader}>Blood Group</th>
                                                <th style={tableHeader}>Units</th>
                                                <th style={tableHeader}>City</th>
                                                <th style={tableHeader}>Urgency</th>
                                                <th style={tableHeader}>Status</th>
                                                <th style={tableHeader}>Action</th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {requests.map((request) => {
                                                const hasAcceptedDonor =
                                                    request.responses?.some(
                                                        response => response.status === "Accepted"
                                                    );

                                                return (
                                                    <tr key={request._id}>
                                                        <td style={tableCell}>
                                                            {request.hospital?.name || "Unknown"}
                                                        </td>

                                                        <td style={tableCell}>
                                                            <strong>{request.bloodGroup}</strong>
                                                        </td>

                                                        <td style={tableCell}>
                                                            {request.units}
                                                        </td>

                                                        <td style={tableCell}>
                                                            {request.city}
                                                        </td>

                                                        <td style={tableCell}>
                                                            <span style={badge(request.urgency)}>
                                                                {request.urgency}
                                                            </span>
                                                        </td>

                                                        <td style={tableCell}>
                                                            <span style={badge(request.status)}>
                                                                {request.status}
                                                            </span>
                                                        </td>

                                                        <td style={tableCell}>
                                                            {request.status === "Completed" ? (
                                                                <span style={badge("Completed")}>
                                                                    Completed ✓
                                                                </span>
                                                            ) : (
                                                                <button
                                                                    onClick={() =>
                                                                        handleCompleteRequest(request._id)
                                                                    }
                                                                    disabled={
                                                                        actionLoading === request._id ||
                                                                        !hasAcceptedDonor
                                                                    }
                                                                    style={{
                                                                        ...styles.completeButton,
                                                                        opacity: !hasAcceptedDonor ? 0.5 : 1,
                                                                        cursor: !hasAcceptedDonor
                                                                            ? "not-allowed"
                                                                            : "pointer"
                                                                    }}
                                                                >
                                                                    {actionLoading === request._id
                                                                        ? "Updating..."
                                                                        : "Mark Completed"}
                                                                </button>
                                                            )}
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                )}

                                {/* EMPTY STATES */}
                                {activeTab === "donors" && donors.length === 0 && (
                                    <p style={styles.empty}>
                                        No donors registered yet.
                                    </p>
                                )}

                                {activeTab === "hospitals" && hospitals.length === 0 && (
                                    <p style={styles.empty}>
                                        No hospitals registered yet.
                                    </p>
                                )}

                                {activeTab === "requests" && requests.length === 0 && (
                                    <p style={styles.empty}>
                                        No blood requests found.
                                    </p>
                                )}

                            </div>
                        </section>

                        <div style={styles.footer}>
                            LifeLink Admin Panel · Blood Donation Management System
                        </div>

                    </>
                )}
            </main>
        </div>
    );
}

// STYLES
const styles = {
    page: {
        minHeight: "100vh",
        background: "#f4f6fa",
        fontFamily: "Arial, sans-serif",
        color: "#20232a"
    },

    navbar: {
        background: "#fff",
        padding: "18px 6%",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        boxShadow: "0 2px 10px rgba(0,0,0,0.06)"
    },

    logo: { fontSize: "25px" },

    adminLabel: {
        fontSize: "11px",
        color: "#777",
        marginLeft: "8px"
    },

    logout: {
        background: "#e63946",
        color: "white",
        border: "none",
        padding: "10px 20px",
        borderRadius: "7px",
        cursor: "pointer"
    },

    container: {
        maxWidth: "1250px",
        margin: "35px auto",
        padding: "0 20px"
    },

    heading: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "15px",
        marginBottom: "30px"
    },

    refresh: {
        padding: "11px 18px",
        background: "#20232a",
        color: "white",
        border: "none",
        borderRadius: "7px",
        cursor: "pointer"
    },

    sectionTitle: {
        fontSize: "21px",
        marginBottom: "20px"
    },

    grid: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
        gap: "18px"
    },

    card: {
        background: "white",
        padding: "23px",
        borderRadius: "12px",
        boxShadow: "0 3px 12px rgba(0,0,0,0.04)",
        border: "1px solid #eee"
    },

    icon: { fontSize: "27px" },

    management: {
        background: "white",
        marginTop: "35px",
        padding: "25px",
        borderRadius: "12px",
        boxShadow: "0 3px 12px rgba(0,0,0,0.04)"
    },

    tabs: {
        display: "flex",
        gap: "10px",
        flexWrap: "wrap",
        borderBottom: "1px solid #eee",
        marginBottom: "20px"
    },

    tab: {
        background: "transparent",
        border: "none",
        padding: "13px 16px",
        cursor: "pointer",
        color: "#666",
        fontSize: "14px"
    },

    activeTab: {
        color: "#e63946",
        borderBottom: "3px solid #e63946",
        fontWeight: "bold"
    },

    tableWrapper: {
        width: "100%",
        overflowX: "auto"
    },

    table: {
        width: "100%",
        borderCollapse: "collapse",
        minWidth: "800px"
    },

    completeButton: {
        padding: "8px 12px",
        background: "#166534",
        color: "white",
        border: "none",
        borderRadius: "6px",
        cursor: "pointer",
        whiteSpace: "nowrap"
    },

    successMessage: {
        padding: "12px",
        marginBottom: "15px",
        borderRadius: "7px",
        background: "#f0fdf4",
        color: "#166534"
    },

    empty: {
        padding: "25px",
        color: "#777",
        textAlign: "center"
    },

    error: {
        color: "#b91c1c",
        background: "#fee2e2",
        padding: "15px",
        borderRadius: "8px"
    },

    message: { padding: "20px" },

    footer: {
        textAlign: "center",
        color: "#888",
        fontSize: "13px",
        padding: "30px 10px"
    }
};

export default AdminDashboard;
