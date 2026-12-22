 const db = require("../config/db");

// =====================================================
// DASHBOARD STATISTICS
// =====================================================

const getDashboardStatistics = async (req, res) => {
    try {
        const [passengers] = await db.query(
            "SELECT COUNT(*) AS total FROM users WHERE role = 'passenger'"
        );

        const [vehicles] = await db.query(
            "SELECT COUNT(*) AS total FROM vehicles"
        );

        const [trips] = await db.query(
            "SELECT COUNT(*) AS total FROM trips"
        );

        const [bookings] = await db.query(
            "SELECT COUNT(*) AS total FROM bookings"
        );

        res.json({
            passengers: passengers[0].total,
            vehicles: vehicles[0].total,
            trips: trips[0].total,
            bookings: bookings[0].total
        });

    } catch (error) {
        console.error(
            "Dashboard statistics error:",
            error
        );

        res.status(500).json({
            message: "Failed to fetch dashboard statistics."
        });
    }
};

// =====================================================
// PASSENGERS
// =====================================================

const getPassengers = async (req, res) => {
    try {
        const [passengers] = await db.query(`
            SELECT
                id,
                first_name,
                last_name,
                email,
                phone,
                status,
                created_at,
                updated_at
            FROM users
            WHERE role = 'passenger'
            ORDER BY created_at DESC
        `);

        res.json({
            passengers
        });

    } catch (error) {
        console.error(
            "Passengers error:",
            error
        );

        res.status(500).json({
            message: "Failed to fetch passengers."
        });
    }
};

// =====================================================
// REPORTS
// =====================================================

const getReports = async (req, res) => {
    try {

        // =================================================
        // PASSENGERS
        // =================================================

        const [passengers] = await db.query(`
            SELECT
                COUNT(*) AS total,
                COALESCE(
                    SUM(
                        CASE
                            WHEN status = 'active'
                            THEN 1
                            ELSE 0
                        END
                    ),
                    0
                ) AS active,
                COALESCE(
                    SUM(
                        CASE
                            WHEN status = 'inactive'
                            THEN 1
                            ELSE 0
                        END
                    ),
                    0
                ) AS inactive
            FROM users
            WHERE role = 'passenger'
        `);

        // =================================================
        // VEHICLES
        // =================================================

        const [vehicles] = await db.query(`
            SELECT
                COUNT(*) AS total,
                COALESCE(
                    SUM(
                        CASE
                            WHEN status = 'active'
                            THEN 1
                            ELSE 0
                        END
                    ),
                    0
                ) AS active,
                COALESCE(
                    SUM(
                        CASE
                            WHEN status = 'inactive'
                            THEN 1
                            ELSE 0
                        END
                    ),
                    0
                ) AS inactive,
                COALESCE(
                    SUM(
                        CASE
                            WHEN status = 'maintenance'
                            THEN 1
                            ELSE 0
                        END
                    ),
                    0
                ) AS maintenance
            FROM vehicles
        `);

        // =================================================
        // TRIPS
        // =================================================

        const [trips] = await db.query(`
            SELECT
                COUNT(*) AS total,
                COALESCE(
                    SUM(
                        CASE
                            WHEN status = 'scheduled'
                            THEN 1
                            ELSE 0
                        END
                    ),
                    0
                ) AS scheduled,
                COALESCE(
                    SUM(
                        CASE
                            WHEN status = 'completed'
                            THEN 1
                            ELSE 0
                        END
                    ),
                    0
                ) AS completed,
                COALESCE(
                    SUM(
                        CASE
                            WHEN status = 'cancelled'
                            THEN 1
                            ELSE 0
                        END
                    ),
                    0
                ) AS cancelled
            FROM trips
        `);

        // =================================================
        // BOOKINGS
        // =================================================

        const [bookings] = await db.query(`
            SELECT
                COUNT(*) AS total,
                COALESCE(
                    SUM(
                        CASE
                            WHEN booking_status = 'pending'
                            THEN 1
                            ELSE 0
                        END
                    ),
                    0
                ) AS pending,
                COALESCE(
                    SUM(
                        CASE
                            WHEN booking_status = 'confirmed'
                            THEN 1
                            ELSE 0
                        END
                    ),
                    0
                ) AS confirmed,
                COALESCE(
                    SUM(
                        CASE
                            WHEN booking_status = 'completed'
                            THEN 1
                            ELSE 0
                        END
                    ),
                    0
                ) AS completed,
                COALESCE(
                    SUM(
                        CASE
                            WHEN booking_status = 'cancelled'
                            THEN 1
                            ELSE 0
                        END
                    ),
                    0
                ) AS cancelled
            FROM bookings
        `);

        // =================================================
        // PAYMENTS
        // =================================================

        const [payments] = await db.query(`
            SELECT
                COUNT(*) AS total,

                COALESCE(
                    SUM(
                        CASE
                            WHEN payment_status = 'successful'
                            THEN 1
                            ELSE 0
                        END
                    ),
                    0
                ) AS successful,

                COALESCE(
                    SUM(
                        CASE
                            WHEN payment_status = 'pending'
                            THEN 1
                            ELSE 0
                        END
                    ),
                    0
                ) AS pending,

                COALESCE(
                    SUM(
                        CASE
                            WHEN payment_status = 'failed'
                            THEN 1
                            ELSE 0
                        END
                    ),
                    0
                ) AS failed,

                COALESCE(
                    SUM(
                        CASE
                            WHEN payment_status = 'refunded'
                            THEN 1
                            ELSE 0
                        END
                    ),
                    0
                ) AS refunded,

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

        // =================================================
        // SEND REPORTS
        // =================================================

        res.json({
            passengers: passengers[0],
            vehicles: vehicles[0],
            trips: trips[0],
            bookings: bookings[0],
            payments: payments[0]
        });

    } catch (error) {
        console.error(
            "Reports error:",
            error
        );

        res.status(500).json({
            message: "Failed to fetch reports.",
            error: error.message
        });
    }
};

// =====================================================
// EXPORTS
// =====================================================

module.exports = {
    getDashboardStatistics,
    getPassengers,
    getReports
};