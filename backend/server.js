 const express = require("express");
const cors = require("cors");

const db = require("./config/db");

const districtRoutes = require("./routes/districtRoutes");
const userRoutes = require("./routes/userRoutes");
const vehicleRoutes = require("./routes/vehicleRoutes");
const tripRoutes = require("./routes/tripRoutes");
const bookingRoutes = require("./routes/bookingRoutes");
const paymentRoutes = require("./routes/paymentRoutes");
const ticketRoutes = require("./routes/ticketRoutes");
const provinceRoutes = require("./routes/provinceRoutes");
const adminRoutes = require("./routes/adminRoutes");

const app = express();

const PORT = process.env.PORT || 5000;

app.use(cors({
    origin: "http://localhost:5173"
}));

app.use(express.json());

app.get("/", (req, res) => {
    res.send("BookRide backend is running!");
});

app.get("/api/test-db", async (req, res) => {
    try {
        const [rows] = await db.query("SELECT 1 AS test");

        res.json({
            message: "MySQL database connected successfully!",
            result: rows
        });
    } catch (error) {
        console.error("Database connection error:", error);

        res.status(500).json({
            message: "Database connection failed."
        });
    }
});

// =====================================================
// DISTRICTS
// =====================================================

app.use("/api/districts", districtRoutes);

// =====================================================
// USERS
// =====================================================

app.use("/api/users", userRoutes);

// =====================================================
// VEHICLES
// =====================================================

app.post("/api/vehicle-test", (req, res) => {
    res.json({
        message: "POST request is reaching the BookRide server!",
        receivedData: req.body
    });
});

app.use("/api/vehicles", vehicleRoutes);

console.log(
    "Vehicle router loaded:",
    vehicleRoutes.stack.map(layer =>
        layer.route
            ? Object.keys(layer.route.methods).map(
                  method =>
                      method.toUpperCase() + " " + layer.route.path
              )
            : "middleware"
    )
);

// =====================================================
// TRIPS
// =====================================================

app.use("/api/trips", tripRoutes);

// =====================================================
// BOOKINGS
// =====================================================

app.use("/api/bookings", bookingRoutes);

console.log(
    "FULL BOOKING ROUTES:",
    bookingRoutes.stack.map((layer, index) => ({
        index,
        path: layer.route ? layer.route.path : "middleware",
        methods: layer.route
            ? Object.keys(layer.route.methods)
            : []
    }))
);

// =====================================================
// PAYMENTS
// =====================================================

app.use("/api/payments", paymentRoutes);

// =====================================================
// DIGITAL TICKETS
// =====================================================

app.use("/api/tickets", ticketRoutes);

// =====================================================
// PROVINCES
// =====================================================

app.use("/api/provinces", provinceRoutes);

// =====================================================
// ADMIN
// =====================================================

// Existing admin routes
app.use("/api/admin", adminRoutes);

// Explicit Reports endpoint
app.get("/api/admin/reports", async (req, res) => {
    try {
        const [passengers] = await db.query(`
            SELECT
                COUNT(*) AS total,
                COALESCE(SUM(status = 'active'), 0) AS active,
                COALESCE(SUM(status = 'inactive'), 0) AS inactive
            FROM users
            WHERE role = 'passenger'
        `);

        const [vehicles] = await db.query(`
            SELECT
                COUNT(*) AS total,
                COALESCE(SUM(status = 'active'), 0) AS active,
                COALESCE(SUM(status = 'inactive'), 0) AS inactive,
                COALESCE(SUM(status = 'maintenance'), 0) AS maintenance
            FROM vehicles
        `);

        const [trips] = await db.query(`
            SELECT
                COUNT(*) AS total,
                COALESCE(SUM(status = 'scheduled'), 0) AS scheduled,
                COALESCE(SUM(status = 'completed'), 0) AS completed,
                COALESCE(SUM(status = 'cancelled'), 0) AS cancelled
            FROM trips
        `);

        const [bookings] = await db.query(`
            SELECT
                COUNT(*) AS total,
                COALESCE(SUM(booking_status = 'pending'), 0) AS pending,
                COALESCE(SUM(booking_status = 'confirmed'), 0) AS confirmed,
                COALESCE(SUM(booking_status = 'completed'), 0) AS completed,
                COALESCE(SUM(booking_status = 'cancelled'), 0) AS cancelled
            FROM bookings
        `);

        const [payments] = await db.query(`
            SELECT
                COUNT(*) AS total,
                COALESCE(SUM(payment_status = 'successful'), 0) AS successful,
                COALESCE(SUM(payment_status = 'pending'), 0) AS pending,
                COALESCE(SUM(payment_status = 'failed'), 0) AS failed,
                COALESCE(SUM(payment_status = 'refunded'), 0) AS refunded,
                COALESCE(
                    SUM(
                        CASE
                            WHEN payment_status = 'successful'
                            THEN amount
                            ELSE 0
                        END
                    ),
                    0
                ) AS revenue
            FROM payments
        `);

        res.json({
            passengers: passengers[0],
            vehicles: vehicles[0],
            trips: trips[0],
            bookings: bookings[0],
            payments: payments[0]
        });

    } catch (error) {
        console.error("Reports error:", error);

        res.status(500).json({
            message: "Failed to fetch reports.",
            error: error.message
        });
    }
});

// =====================================================
// START SERVER
// =====================================================

app.listen(PORT, () => {
    console.log(`BookRide backend running on http://localhost:${PORT}`);
});