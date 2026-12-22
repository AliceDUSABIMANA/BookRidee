   import { useState } from "react";

function ForgotPassword() {
    const [email, setEmail] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        setMessage("");

        if (newPassword !== confirmPassword) {
            setMessage("Passwords do not match.");
            return;
        }

        if (newPassword.length < 6) {
            setMessage("Password must be at least 6 characters.");
            return;
        }

        setLoading(true);

        try {
            const response = await fetch(
                "http://localhost:5000/api/users/forgot-password",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        email,
                        new_password: newPassword
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                setMessage(data.message || "Password reset failed.");
                return;
            }

            setMessage(
                "Password reset successfully. Redirecting to login..."
            );

            setTimeout(() => {
                window.location.href = "/login";
            }, 1500);

        } catch (error) {
            console.error("Forgot password error:", error);
            setMessage("ERROR: " + error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div
            style={{
                minHeight: "100vh",
                background: "#ffffff",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                padding: "20px",
                boxSizing: "border-box"
            }}
        >
            <div
                style={{
                    width: "100%",
                    maxWidth: "420px",
                    background: "#ffffff",
                    border: "1px solid #e0e0e0",
                    borderRadius: "14px",
                    padding: "40px",
                    boxSizing: "border-box",
                    boxShadow: "0 8px 25px rgba(11, 93, 42, 0.10)"
                }}
            >
                <div
                    style={{
                        textAlign: "center",
                        marginBottom: "30px"
                    }}
                >
                    <h1
                        style={{
                            margin: "0",
                            color: "#0b5d2a",
                            fontSize: "32px",
                            fontWeight: "700"
                        }}
                    >
                        BookRide
                    </h1>

                    <p
                        style={{
                            margin: "8px 0 0",
                            color: "#16803c",
                            fontSize: "15px"
                        }}
                    >
                        Smart Transport Booking System
                    </p>
                </div>

                <h2
                    style={{
                        margin: "0 0 8px",
                        color: "#0b5d2a",
                        fontSize: "24px"
                    }}
                >
                    Reset Password
                </h2>

                <p
                    style={{
                        margin: "0 0 25px",
                        color: "#555555",
                        fontSize: "14px"
                    }}
                >
                    Enter your email and choose a new password.
                </p>

                <form onSubmit={handleSubmit}>

                    {/* Email */}
                    <div style={{ marginBottom: "18px" }}>
                        <label
                            style={{
                                display: "block",
                                marginBottom: "7px",
                                color: "#0b5d2a",
                                fontWeight: "600",
                                fontSize: "14px"
                            }}
                        >
                            Email
                        </label>

                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="Enter your email"
                            required
                            style={{
                                width: "100%",
                                height: "46px",
                                padding: "0 13px",
                                border: "1px solid #cccccc",
                                borderRadius: "7px",
                                boxSizing: "border-box",
                                fontSize: "14px"
                            }}
                        />
                    </div>

                    {/* New Password */}
                    <div style={{ marginBottom: "18px" }}>
                        <label
                            style={{
                                display: "block",
                                marginBottom: "7px",
                                color: "#0b5d2a",
                                fontWeight: "600",
                                fontSize: "14px"
                            }}
                        >
                            New Password
                        </label>

                        <input
                            type="password"
                            value={newPassword}
                            onChange={(e) =>
                                setNewPassword(e.target.value)
                            }
                            placeholder="Enter new password"
                            required
                            style={{
                                width: "100%",
                                height: "46px",
                                padding: "0 13px",
                                border: "1px solid #cccccc",
                                borderRadius: "7px",
                                boxSizing: "border-box",
                                fontSize: "14px"
                            }}
                        />
                    </div>

                    {/* Confirm Password */}
                    <div style={{ marginBottom: "22px" }}>
                        <label
                            style={{
                                display: "block",
                                marginBottom: "7px",
                                color: "#0b5d2a",
                                fontWeight: "600",
                                fontSize: "14px"
                            }}
                        >
                            Confirm New Password
                        </label>

                        <input
                            type="password"
                            value={confirmPassword}
                            onChange={(e) =>
                                setConfirmPassword(e.target.value)
                            }
                            placeholder="Confirm new password"
                            required
                            style={{
                                width: "100%",
                                height: "46px",
                                padding: "0 13px",
                                border: "1px solid #cccccc",
                                borderRadius: "7px",
                                boxSizing: "border-box",
                                fontSize: "14px"
                            }}
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        style={{
                            width: "100%",
                            height: "48px",
                            background: loading
                                ? "#8fbea2"
                                : "#16803c",
                            color: "#ffffff",
                            border: "none",
                            borderRadius: "7px",
                            cursor: loading
                                ? "not-allowed"
                                : "pointer",
                            fontSize: "16px",
                            fontWeight: "600"
                        }}
                    >
                        {loading ? "Resetting..." : "Reset Password"}
                    </button>

                </form>

                {message && (
                    <p
                        style={{
                            textAlign: "center",
                            marginTop: "15px",
                            color: "#0b5d2a",
                            fontSize: "14px"
                        }}
                    >
                        {message}
                    </p>
                )}

                <div
                    style={{
                        textAlign: "center",
                        marginTop: "25px",
                        paddingTop: "20px",
                        borderTop: "1px solid #eeeeee"
                    }}
                >
                    <button
                        type="button"
                        onClick={() => {
                            window.location.href = "/login";
                        }}
                        style={{
                            background: "none",
                            border: "none",
                            color: "#16803c",
                            cursor: "pointer",
                            fontWeight: "700"
                        }}
                    >
                        Back to Login
                    </button>
                </div>
            </div>
        </div>
    );
}

export default ForgotPassword;