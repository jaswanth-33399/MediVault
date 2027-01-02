
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

function Login() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });

    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    const handleChange = (event) => {
        setFormData({
            ...formData,
            [event.target.name]: event.target.value
        });
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        setMessage("");
        setLoading(true);

        try {
            const response = await fetch(
                "http://localhost:5000/api/auth/login",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(formData)
                }
            );

            const data = await response.json();

            if (response.ok) {
                localStorage.setItem("token", data.token);
                navigate("/profile");
            } else {
                setMessage(data.message || "Login failed. Please try again.");
            }
        } catch (error) {
            console.error("Login error:", error);
            setMessage("Unable to connect to server. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">

            <div className="login-card">

                <div className="login-brand">
                    <div className="login-brand-icon">✚</div>
                    <h1>Medi<span>Vault</span></h1>
                    <p>Your health, organized securely.</p>
                </div>

                <div className="login-heading">
                    <h2>Welcome Back!</h2>
                    <p>Login to access your personal medical dashboard.</p>
                </div>

                {message && (
                    <div className="login-message">
                        {message}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="login-form">

                    <div className="login-form-group">
                        <label htmlFor="login-email">Email Address</label>

                        <input
                            id="login-email"
                            type="email"
                            name="email"
                            placeholder="Enter your email"
                            value={formData.email}
                            onChange={handleChange}
                            autoComplete="email"
                            required
                        />
                    </div>

                    <div className="login-form-group">
                        <label htmlFor="login-password">Password</label>

                        <div className="login-password-wrapper">
                            <input
                                id="login-password"
                                type={showPassword ? "text" : "password"}
                                name="password"
                                placeholder="Enter your password"
                                value={formData.password}
                                onChange={handleChange}
                                autoComplete="current-password"
                                required
                            />

                            <button
                                type="button"
                                className="login-password-toggle"
                                onClick={() =>
                                    setShowPassword(!showPassword)
                                }
                            >
                                {showPassword ? "Hide" : "Show"}
                            </button>
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="login-submit-button"
                        disabled={loading}
                    >
                        {loading ? "Logging in..." : "Login to MediVault"}
                    </button>

                </form>

                <div className="login-register-link">
                    <p>
                        Don't have an account?{" "}
                        <Link to="/register">Create an account</Link>
                    </p>
                </div>

                <div className="login-security-note">
                    <span>🔒</span>
                    Your medical information is protected.
                </div>

            </div>

        </div>
    );
}

export default Login;
