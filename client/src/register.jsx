
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function Register() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        phone: ""
    });

    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [success, setSuccess] = useState(false);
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
        setSuccess(false);
        setLoading(true);

        try {
            const response = await fetch(
                "http://localhost:5000/api/auth/register",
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
                setSuccess(true);
                setMessage("Registration successful! Redirecting to login...");

                setFormData({
                    name: "",
                    email: "",
                    password: "",
                    phone: ""
                });

                setTimeout(() => {
                    navigate("/login");
                }, 1500);
            } else {
                setMessage(data.message || "Registration failed. Please try again.");
            }
        } catch (error) {
            console.error("Registration error:", error);
            setMessage("Unable to connect to server. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page register-page">

            <div className="login-card register-card">

                <div className="login-brand">
                    <div className="login-brand-icon">✚</div>
                    <h1>Medi<span>Vault</span></h1>
                    <p>Your health, organized securely.</p>
                </div>

                <div className="login-heading">
                    <h2>Create Account</h2>
                    <p>Join MediVault and manage your medicines securely.</p>
                </div>

                {message && (
                    <div className={success ? "register-success-message" : "login-message"}>
                        {message}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="login-form">

                    <div className="login-form-group">
                        <label htmlFor="register-name">Full Name</label>
                        <input
                            id="register-name"
                            type="text"
                            name="name"
                            placeholder="Enter your full name"
                            value={formData.name}
                            onChange={handleChange}
                            autoComplete="name"
                            required
                        />
                    </div>

                    <div className="login-form-group">
                        <label htmlFor="register-email">Email Address</label>
                        <input
                            id="register-email"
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
                        <label htmlFor="register-password">Password</label>

                        <div className="login-password-wrapper">
                            <input
                                id="register-password"
                                type={showPassword ? "text" : "password"}
                                name="password"
                                placeholder="Create a password"
                                value={formData.password}
                                onChange={handleChange}
                                autoComplete="new-password"
                                minLength="6"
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

                        <span className="register-field-hint">
                            Use at least 6 characters.
                        </span>
                    </div>

                    <div className="login-form-group">
                        <label htmlFor="register-phone">
                            Phone Number <span className="register-optional">(Optional)</span>
                        </label>

                        <input
                            id="register-phone"
                            type="tel"
                            name="phone"
                            placeholder="Enter your phone number"
                            value={formData.phone}
                            onChange={handleChange}
                            autoComplete="tel"
                        />
                    </div>

                    <button
                        type="submit"
                        className="login-submit-button"
                        disabled={loading}
                    >
                        {loading ? "Creating Account..." : "Create Account"}
                    </button>

                </form>

                <div className="login-register-link">
                    <p>
                        Already have an account?{" "}
                        <Link to="/login">Login here</Link>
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

export default Register;
