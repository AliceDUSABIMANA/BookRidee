    import { useState } from "react";

function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const response = await fetch(
                "http://localhost:5000/api/users/login",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        email,
                        password
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                setMessage(data.message || "Login failed.");
                return;
            }

            localStorage.setItem(
                "bookride_user",
                JSON.stringify(data.user)
            );

            setMessage("Login successful!");

            if (data.user.role === "admin") {
                window.location.href = "/admin-dashboard";
            } else {
                window.location.href = "/passenger-dashboard";
            }

        } catch (error) {
            console.error("Login error:", error);
            setMessage("ERROR: " + error.message);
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
                {/* Logo / Brand */}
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

                {/* Login Heading */}
                <div style={{ marginBottom: "25px" }}>
                    
<h2
    style={{
        margin: "0 0 8px",
        color: "#0b5d2a",
        fontSize: "24px"
    }}
>
    Welcome Back
</h2>
                    <p
                        style={{
                            margin: "0",
                            color: "#555555",
                            fontSize: "14px"
                        }}
                    >
                       Sign in to continue
                    </p>
                </div>

                <form onSubmit={handleSubmit}>

                    {/* Email */}
                    <div style={{ marginBottom: "20px" }}>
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
                                outline: "none",
                                fontSize: "14px",
                                boxSizing: "border-box"
                            }}
                        />
                    </div>

                    {/* Password */}
                    <div style={{ marginBottom: "10px" }}>
                        <label
                            style={{
                                display: "block",
                                marginBottom: "7px",
                                color: "#0b5d2a",
                                fontWeight: "600",
                                fontSize: "14px"
                            }}
                        >
                            Password
                        </label>

                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Enter your password"
                            required
                            style={{
                                width: "100%",
                                height: "46px",
                                padding: "0 13px",
                                border: "1px solid #cccccc",
                                borderRadius: "7px",
                                outline: "none",
                                fontSize: "14px",
                                boxSizing: "border-box"
                            }}
                        />
                    </div>

                    {/* Forgot Password */}
                    <div
                        style={{
                            textAlign: "right",
                            marginBottom: "22px"
                        }}
                    >
                        <button
                            type="button"
                            onClick={() => {
                                window.location.href = "/forgot-password";
                            }}
                            style={{
                                background: "none",
                                border: "none",
                                color: "#16803c",
                                cursor: "pointer",
                                padding: "0",
                                fontSize: "14px",
                                fontWeight: "600"
                            }}
                        >
                            Forgot Password?
                        </button>
                    </div>

                    {/* Login Button */}
                    <button
                        type="submit"
                        style={{
                            width: "100%",
                            height: "48px",
                            background: "#16803c",
                            color: "#ffffff",
                            border: "none",
                            borderRadius: "7px",
                            cursor: "pointer",
                            fontSize: "16px",
                            fontWeight: "600"
                        }}
                    >
                        Login
                    </button>

                    {/* Message */}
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

                </form>

                {/* Register */}
                <div
                    style={{
                        textAlign: "center",
                        marginTop: "28px",
                        paddingTop: "22px",
                        borderTop: "1px solid #eeeeee",
                        fontSize: "14px",
                        color: "#555555"
                    }}
                >
                    Don't have an account?{" "}

                    <button
                        type="button"
                        onClick={() => {
                            window.location.href = "/register";
                        }}
                        style={{
                            background: "none",
                            border: "none",
                            color: "#16803c",
                            cursor: "pointer",
                            padding: "0",
                            fontWeight: "700",
                            fontSize: "14px"
                        }}
                    >
                        Register
                    </button>
                </div>

            </div>
        </div>
    );
}

export default Login;