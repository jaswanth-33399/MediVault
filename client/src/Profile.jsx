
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
            description: "Search medicines and explore their information.",
            path: "/medicines",
            icon: "🔍"
        },
        {
            title: "Prescriptions",
            description: "View and manage your prescriptions.",
            path: "/prescriptions",
            icon: "📋"
        },
        {
            title: "My Medicines",
            description: "Manage your medicine stock and expiry dates.",
            path: "/my-medicines",
            icon: "💊"
        },
        {
            title: "Medicine Schedules",
            description: "Manage medicine timings and reminders.",
            path: "/medicine-schedules",
            icon: "⏰"
        }
    ];

    if (error) {
        return (
            <div className="dashboard-error">
                <h2>{error}</h2>
                <button onClick={() => navigate("/login")}>
                    Go to Login
                </button>
            </div>
        );
    }

    if (!user) {
        return <h2 className="dashboard-loading">Loading dashboard...</h2>;
    }

    return (
        <div className="dashboard">

            <header className="dashboard-header">
                <div>
                    <h1>MediVault</h1>
                    <p>Your Personal Medicine Manager</p>
                </div>

                <button
                    className="logout-button"
                    onClick={handleLogout}
                >
                    Logout
                </button>
            </header>

            <main className="dashboard-content">

                <section className="welcome-section">
                    <h2>Welcome, {user.name} 👋</h2>
                    <p>
                        Manage your medicines, prescriptions and
                        medication schedules in one place.
                    </p>
                </section>

                <section className="profile-section">
                    <h2>My Profile</h2>

                    <div className="profile-details">
                        <p><strong>Name:</strong> {user.name}</p>
                        <p><strong>Email:</strong> {user.email}</p>
                        <p><strong>Phone:</strong> {user.phone || "Not provided"}</p>
                    </div>
                </section>

                <section className="dashboard-navigation">
                    <h2>Explore MediVault</h2>

                    <div className="navigation-grid">
                        {navigationItems.map((item) => (
                            <div
                                className="navigation-card"
                                key={item.path}
                                onClick={() => navigate(item.path)}
                            >
                                <span className="navigation-icon">
                                    {item.icon}
                                </span>

                                <h3>{item.title}</h3>

                                <p>{item.description}</p>

                                <span className="navigation-link">
                                    Open Section →
                                </span>
                            </div>
                        ))}
                    </div>
                </section>

            </main>
        </div>
    );
}

export default Profile;
