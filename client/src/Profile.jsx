
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function Profile() {
    const navigate = useNavigate();

    const [user, setUser] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchProfile = async () => {
            const token = localStorage.getItem("token");

            if (!token) {
                setError("No login token found.");
                return;
            }

            try {
                const response = await fetch(
                    "http://localhost:5000/api/auth/profile",
                    {
                        method: "GET",
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (response.ok) {
                    setUser(data.user);
                } else {
                    setError(data.message || "Unable to load profile.");
                }
            } catch (error) {
                console.error("Profile error:", error);
                setError("Unable to connect to server.");
            }
        };

        fetchProfile();
    }, []);

    const handleLogout = () => {
        localStorage.removeItem("token");
        navigate("/login");
    };

    const navigationItems = [
        {
            title: "Medicine Search",
            description: "Explore medicine information and details.",
            path: "/medicines",
            icon: "🔍",
            color: "blue",
            number: "01"
        },
        {
            title: "Prescriptions",
            description: "Store and manage your doctor prescriptions.",
            path: "/prescriptions",
            icon: "📋",
            color: "purple",
            number: "02"
        },
        {
            title: "My Medicines",
            description: "Track your medicine stock and expiry dates.",
            path: "/my-medicines",
            icon: "💊",
            color: "green",
            number: "03"
        },
        {
            title: "Medicine Schedules",
            description: "Organize medication timings and reminders.",
            path: "/medicine-schedules",
            icon: "⏰",
            color: "orange",
            number: "04"
        }
    ];

    if (error) {
        return (
            <div className="dashboard-state">
                <div className="dashboard-state-icon">!</div>
                <h2>Unable to load dashboard</h2>
                <p>{error}</p>
                <button onClick={() => navigate("/login")}>
                    Go to Login
                </button>
            </div>
        );
    }

    if (!user) {
        return (
            <div className="dashboard-state">
                <div className="dashboard-loader"></div>
                <h2>Preparing your dashboard...</h2>
                <p>Please wait while we load your information.</p>
            </div>
        );
    }

    return (
        <div className="dashboard">

            <header className="dashboard-header">
                <div className="dashboard-brand">
                    <div className="dashboard-brand-icon">✚</div>

                    <div>
                        <h1>Medi<span>Vault</span></h1>
                        <p>Personal Medicine Manager</p>
                    </div>
                </div>

                <button
                    className="logout-button"
                    onClick={handleLogout}
                >
                    <span>↪</span> Logout
                </button>
            </header>

            <main className="dashboard-content">

                <section className="dashboard-hero">
                    <div className="dashboard-hero-content">
                        <span className="dashboard-eyebrow">
                            YOUR HEALTH DASHBOARD
                        </span>

                        <h2>
                            Welcome back, <span>{user.name}</span> 👋
                        </h2>

                        <p>
                            Take control of your health. Manage your
                            medicines, prescriptions and daily medication
                            schedules from one place.
                        </p>
                    </div>

                    <div className="dashboard-hero-visual">
                        <div className="dashboard-hero-icon">✚</div>
                        <span>Your health matters</span>
                    </div>
                </section>

                <section className="profile-section">

                    <div className="section-heading">
                        <div>
                            <span className="dashboard-eyebrow">
                                ACCOUNT INFORMATION
                            </span>
                            <h2>My Profile</h2>
                        </div>

                        <span className="profile-status">
                            ● Account Active
                        </span>
                    </div>

                    <div className="profile-details">

                        <div className="profile-avatar">
                            {user.name?.charAt(0).toUpperCase()}
                        </div>

                        <div className="profile-info">
                            <div className="profile-info-item">
                                <span>Full Name</span>
                                <strong>{user.name}</strong>
                            </div>

                            <div className="profile-info-item">
                                <span>Email Address</span>
                                <strong>{user.email}</strong>
                            </div>

                            <div className="profile-info-item">
                                <span>Phone Number</span>
                                <strong>
                                    {user.phone || "Not provided"}
                                </strong>
                            </div>
                        </div>

                    </div>
                </section>

                <section className="dashboard-navigation">

                    <div className="section-heading">
                        <div>
                            <span className="dashboard-eyebrow">
                                YOUR HEALTH TOOLS
                            </span>
                            <h2>Explore MediVault</h2>
                            <p>Choose a section to get started.</p>
                        </div>
                    </div>

                    <div className="navigation-grid">

                        {navigationItems.map((item) => (
                            <div
                                className="navigation-card"
                                key={item.path}
                                onClick={() => navigate(item.path)}
                                role="button"
                                tabIndex={0}
                                onKeyDown={(event) => {
                                    if (
                                        event.key === "Enter" ||
                                        event.key === " "
                                    ) {
                                        navigate(item.path);
                                    }
                                }}
                            >
                                <div className="navigation-card-top">
                                    <div className={`navigation-icon ${item.color}`}>
                                        {item.icon}
                                    </div>

                                    <span className="navigation-number">
                                        {item.number}
                                    </span>
                                </div>

                                <h3>{item.title}</h3>

                                <p>{item.description}</p>

                                <div className="navigation-card-footer">
                                    <span>Explore section</span>
                                    <span className="navigation-arrow">→</span>
                                </div>
                            </div>
                        ))}

                    </div>
                </section>

                <footer className="dashboard-footer">
                    <span>✚ MediVault</span>
                    <p>Your health, organized securely.</p>
                </footer>

            </main>
        </div>
    );
}

export default Profile;
