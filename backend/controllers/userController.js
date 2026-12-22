 const db = require("../config/db");
const bcrypt = require("bcrypt");

// =====================================================
// REGISTER A NEW PASSENGER
// =====================================================
const registerUser = async (req, res) => {
    try {
        const {
            first_name,
            last_name,
            email,
            phone,
            password
        } = req.body;

        // Validate required fields
        if (!first_name || !last_name || !email || !password) {
            return res.status(400).json({
                message: "First name, last name, email and password are required."
            });
        }

        // Check if email already exists
        const [existingUser] = await db.query(
            "SELECT id FROM users WHERE email = ?",
            [email]
        );

        if (existingUser.length > 0) {
            return res.status(409).json({
                message: "Email is already registered."
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Insert user
        const [result] = await db.query(
            `INSERT INTO users
            (first_name, last_name, email, phone, password, role, status)
            VALUES (?, ?, ?, ?, ?, 'passenger', 'active')`,
            [
                first_name,
                last_name,
                email,
                phone || null,
                hashedPassword
            ]
        );

        res.status(201).json({
            message: "Passenger registered successfully.",
            user_id: result.insertId
        });

    } catch (error) {
        console.error("Error registering user:", error);

        res.status(500).json({
            message: "Failed to register passenger."
        });
    }
};


// =====================================================
// LOGIN USER
// =====================================================
const loginUser = async (req, res) => {
    try {
        const {
            email,
            password
        } = req.body;

        // Validate required fields
        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required."
            });
        }

        // Find user by email
        const [users] = await db.query(
            `SELECT
                id,
                first_name,
                last_name,
                email,
                phone,
                password,
                role,
                status
             FROM users
             WHERE email = ?`,
            [email]
        );

        // User not found
        if (users.length === 0) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        const user = users[0];

        // Check account status
        if (user.status !== "active") {
            return res.status(403).json({
                message: "Your account is inactive."
            });
        }

        // Compare password with hashed password
        const passwordMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!passwordMatch) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        // Do not send password to frontend
        delete user.password;

        // Login successful
        res.status(200).json({
            message: "Login successful.",
            user: user
        });

    } catch (error) {
        console.error("Error logging in user:", error);

        res.status(500).json({
            message: "Login failed."
        });
    }
};


// =====================================================
// EXPORT CONTROLLERS
// =====================================================
// =====================================================
// FORGOT PASSWORD
// =====================================================
const forgotPassword = async (req, res) => {
    try {
        const {
            email,
            new_password
        } = req.body;

        // Validate required fields
        if (!email || !new_password) {
            return res.status(400).json({
                message: "Email and new password are required."
            });
        }

        // Check if user exists
        const [users] = await db.query(
            `SELECT id, status
             FROM users
             WHERE email = ?`,
            [email]
        );

        if (users.length === 0) {
            return res.status(404).json({
                message: "No account found with this email."
            });
        }

        const user = users[0];

        // Check account status
        if (user.status !== "active") {
            return res.status(403).json({
                message: "Your account is inactive."
            });
        }

        // Hash new password
        const hashedPassword = await bcrypt.hash(
            new_password,
            10
        );

        // Update password
        await db.query(
            `UPDATE users
             SET password = ?
             WHERE id = ?`,
            [
                hashedPassword,
                user.id
            ]
        );

        res.status(200).json({
            message: "Password reset successfully."
        });

    } catch (error) {
        console.error("Error resetting password:", error);

        res.status(500).json({
            message: "Failed to reset password."
        });
    }
};

module.exports = {
    registerUser,
    loginUser,
    forgotPassword
};
    