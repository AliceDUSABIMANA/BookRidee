 
const db = require("../config/db");

// =====================================================
// CREATE PAYMENT
// POST /api/payments
// =====================================================
const createPayment = async (req, res) => {
    try {
        const {
            booking_id,
            user_id,
            amount,
            payment_method,
            transaction_reference
        } = req.body;

        // -------------------------------------------------
        // VALIDATE REQUIRED FIELDS
        // -------------------------------------------------
        if (
            !booking_id ||
            !user_id ||
            !amount ||
            !payment_method
        ) {
            return res.status(400).json({
                message:
                    "Booking ID, user ID, amount and payment method are required."
            });
        }

        // -------------------------------------------------
        // ALLOWED PAYMENT METHODS
        // -------------------------------------------------
        const allowedMethods = [
            "mobile_money",
            "card",
            "bank_account"
        ];

        if (!allowedMethods.includes(payment_method)) {
            return res.status(400).json({
                message: "Invalid payment method."
            });
        }

        // -------------------------------------------------
        // GET BOOKING
        // -------------------------------------------------
        const [bookings] = await db.query(
            `SELECT
                id,
                user_id,
                amount,
                booking_status
             FROM bookings
             WHERE id = ?`,
            [booking_id]
        );

        if (bookings.length === 0) {
            return res.status(404).json({
                message: "Booking not found."
            });
        }

        const booking = bookings[0];

        // -------------------------------------------------
        // CHECK BOOKING OWNER
        // -------------------------------------------------
        if (
            Number(booking.user_id) !==
            Number(user_id)
        ) {
            return res.status(403).json({
                message:
                    "This booking does not belong to this user."
            });
        }

        // -------------------------------------------------
        // CHECK BOOKING STATUS
        // -------------------------------------------------
        if (booking.booking_status === "cancelled") {
            return res.status(400).json({
                message:
                    "Cannot make payment for a cancelled booking."
            });
        }

        if (booking.booking_status === "completed") {
            return res.status(400).json({
                message:
                    "This booking is already completed."
            });
        }

        // -------------------------------------------------
        // CHECK PAYMENT AMOUNT
        // IMPORTANT:
        // Passenger cannot change the booking price.
        // The database booking amount is the real amount.
        // -------------------------------------------------
        if (
            Number(amount) !==
            Number(booking.amount)
        ) {
            return res.status(400).json({
                message:
                    "Payment amount does not match booking amount."
            });
        }

        // -------------------------------------------------
        // CHECK EXISTING PAYMENT
        // -------------------------------------------------
        const [existingPayments] = await db.query(
            `SELECT
                id,
                payment_status,
                transaction_reference
             FROM payments
             WHERE booking_id = ?
             ORDER BY created_at DESC
             LIMIT 1`,
            [booking_id]
        );

        if (existingPayments.length > 0) {
            const existingPayment =
                existingPayments[0];

            if (
                existingPayment.payment_status ===
                "successful"
            ) {
                return res.status(400).json({
                    message:
                        "This booking has already been paid.",
                    payment_status: "successful"
                });
            }

            // -------------------------------------------------
            // IF A PAYMENT IS ALREADY PENDING
            // -------------------------------------------------
            if (
                existingPayment.payment_status ===
                "pending"
            ) {
                return res.status(200).json({
                    message:
                        "Payment is already pending.",
                    payment: {
                        id: existingPayment.id,
                        booking_id: Number(booking_id),
                        user_id: Number(user_id),
                        amount: Number(booking.amount),
                        payment_method:
                            payment_method,
                        payment_status:
                            "pending",
                        transaction_reference:
                            existingPayment.transaction_reference
                    }
                });
            }
        }

        // -------------------------------------------------
        // GENERATE TRANSACTION REFERENCE
        // -------------------------------------------------
        const generatedReference =
            transaction_reference ||
            `TXN-${Date.now()}-${Math.floor(
                1000 + Math.random() * 9000
            )}`;

        // -------------------------------------------------
        // CREATE PAYMENT AS PENDING
        // -------------------------------------------------
        const [result] = await db.query(
            `INSERT INTO payments
            (
                booking_id,
                user_id,
                amount,
                payment_method,
                payment_status,
                transaction_reference,
                paid_at
            )
            VALUES (?, ?, ?, ?, 'pending', ?, NULL)`,
            [
                booking_id,
                user_id,
                booking.amount,
                payment_method,
                generatedReference
            ]
        );

        // -------------------------------------------------
        // PAYMENT IS CURRENTLY PENDING
        // -------------------------------------------------
        return res.status(201).json({
            message:
                "Payment request created. Payment is pending.",

            payment: {
                id: result.insertId,
                booking_id: Number(booking_id),
                user_id: Number(user_id),
                amount: Number(booking.amount),
                payment_method:
                    payment_method,
                payment_status:
                    "pending",
                transaction_reference:
                    generatedReference
            }
        });

    } catch (error) {
        console.error(
            "Error creating payment:",
            error
        );

        return res.status(500).json({
            message:
                "Failed to create payment."
        });
    }
};


// =====================================================
// UPDATE PAYMENT STATUS
// POST /api/payments/:id/status
// =====================================================
//
// This is a TEST/DEMO payment processor.
// It allows us to simulate:
//
// pending -> successful
// pending -> failed
//
// A real payment provider would normally call this
// after processing the actual payment.
// =====================================================
const updatePaymentStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const allowedStatuses = [
            "successful",
            "failed"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message:
                    "Status must be successful or failed."
            });
        }

        // -------------------------------------------------
        // GET PAYMENT
        // -------------------------------------------------
        const [payments] = await db.query(
            `SELECT
                id,
                booking_id,
                user_id,
                amount,
                payment_method,
                payment_status,
                transaction_reference
             FROM payments
             WHERE id = ?
             LIMIT 1`,
            [id]
        );

        if (payments.length === 0) {
            return res.status(404).json({
                message:
                    "Payment not found."
            });
        }

        const payment = payments[0];

        // -------------------------------------------------
        // DO NOT PROCESS AGAIN
        // -------------------------------------------------
        if (
            payment.payment_status ===
            "successful"
        ) {
            return res.status(400).json({
                message:
                    "This payment is already successful.",
                payment_status:
                    "successful"
            });
        }

        if (
            payment.payment_status ===
            "failed"
        ) {
            return res.status(400).json({
                message:
                    "This payment has already failed.",
                payment_status:
                    "failed"
            });
        }

        // -------------------------------------------------
        // SUCCESSFUL PAYMENT
        // -------------------------------------------------
        if (status === "successful") {

            await db.query(
                `UPDATE payments
                 SET
                    payment_status = 'successful',
                    paid_at = CURRENT_TIMESTAMP
                 WHERE id = ?`,
                [id]
            );

            // ---------------------------------------------
            // CONFIRM BOOKING
            // ---------------------------------------------
            await db.query(
                `UPDATE bookings
                 SET booking_status = 'confirmed'
                 WHERE id = ?`,
                [payment.booking_id]
            );

            // ---------------------------------------------
            // CREATE DIGITAL TICKET
            // ---------------------------------------------
            const [existingTickets] =
                await db.query(
                    `SELECT
                        id,
                        booking_id,
                        ticket_number,
                        ticket_status,
                        issued_at,
                        created_at,
                        updated_at
                     FROM digital_tickets
                     WHERE booking_id = ?
                     LIMIT 1`,
                    [payment.booking_id]
                );

            let ticket;

            if (existingTickets.length > 0) {

                ticket = existingTickets[0];

            } else {

                const ticketNumber =
                    `BR-TKT-${Date.now()}-${Math.floor(
                        1000 + Math.random() * 9000
                    )}`;

                const [ticketResult] =
                    await db.query(
                        `INSERT INTO digital_tickets
                        (
                            booking_id,
                            ticket_number,
                            ticket_status
                        )
                        VALUES (?, ?, 'active')`,
                        [
                            payment.booking_id,
                            ticketNumber
                        ]
                    );

                const [createdTickets] =
                    await db.query(
                        `SELECT
                            id,
                            booking_id,
                            ticket_number,
                            ticket_status,
                            issued_at,
                            created_at,
                            updated_at
                         FROM digital_tickets
                         WHERE id = ?
                         LIMIT 1`,
                        [ticketResult.insertId]
                    );

                ticket =
                    createdTickets[0];
            }

            return res.status(200).json({
                message:
                    "Payment successful.",

                payment: {
                    id: payment.id,
                    booking_id:
                        Number(payment.booking_id),
                    user_id:
                        Number(payment.user_id),
                    amount:
                        Number(payment.amount),
                    payment_method:
                        payment.payment_method,
                    payment_status:
                        "successful",
                    transaction_reference:
                        payment.transaction_reference
                },

                ticket
            });
        }

        // -------------------------------------------------
        // FAILED PAYMENT
        // -------------------------------------------------
        await db.query(
            `UPDATE payments
             SET
                payment_status = 'failed',
                paid_at = NULL
             WHERE id = ?`,
            [id]
        );

        return res.status(200).json({
            message:
                "Payment failed.",

            payment: {
                id: payment.id,
                booking_id:
                    Number(payment.booking_id),
                user_id:
                    Number(payment.user_id),
                amount:
                    Number(payment.amount),
                payment_method:
                    payment.payment_method,
                payment_status:
                    "failed",
                transaction_reference:
                    payment.transaction_reference
            }
        });

    } catch (error) {
        console.error(
            "Error updating payment status:",
            error
        );

        return res.status(500).json({
            message:
                "Failed to update payment status."
        });
    }
};


// =====================================================
// GET USER PAYMENTS
// GET /api/payments/user/:user_id
// =====================================================
const getUserPayments = async (req, res) => {
    try {
        const { user_id } = req.params;

        const [payments] = await db.query(
            `SELECT
                p.id,
                p.booking_id,
                p.user_id,
                p.amount,
                p.payment_method,
                p.payment_status,
                p.transaction_reference,
                p.paid_at,
                p.created_at,

                b.booking_reference,
                b.booking_status,

                t.travel_date,
                t.departure_time,
                t.arrival_time,

                od.name AS origin,
                dd.name AS destination,

                v.vehicle_number,

                ts.seat_number

             FROM payments p

             LEFT JOIN bookings b
                ON p.booking_id = b.id

             LEFT JOIN trips t
                ON b.trip_id = t.id

             LEFT JOIN districts od
                ON t.origin_district_id = od.id

             LEFT JOIN districts dd
                ON t.destination_district_id = dd.id

             LEFT JOIN vehicles v
                ON t.vehicle_id = v.id

             LEFT JOIN trip_seats ts
                ON b.seat_id = ts.id

             WHERE p.user_id = ?

             ORDER BY p.created_at DESC`,
            [user_id]
        );

        return res.status(200).json({
            payments
        });

    } catch (error) {
        console.error(
            "Error fetching user payments:",
            error
        );

        return res.status(500).json({
            message:
                "Failed to fetch payments."
        });
    }
};


// =====================================================
// GET ALL PAYMENTS - ADMIN
// GET /api/payments/admin/all
// =====================================================
const getAllPayments = async (req, res) => {
    try {
        const [payments] = await db.query(
            `SELECT
                p.id,
                p.booking_id,
                p.user_id,
                p.amount,
                p.payment_method,
                p.payment_status,
                p.transaction_reference,
                p.paid_at,
                p.created_at,

                b.booking_reference,
                b.booking_status,

                CONCAT(
                    u.first_name,
                    ' ',
                    u.last_name
                ) AS passenger_name,

                u.email AS passenger_email

             FROM payments p

             LEFT JOIN bookings b
                ON p.booking_id = b.id

             LEFT JOIN users u
                ON p.user_id = u.id

             ORDER BY p.created_at DESC`
        );

        return res.status(200).json({
            payments
        });

    } catch (error) {
        console.error(
            "Error fetching all payments:",
            error
        );

        return res.status(500).json({
            message:
                "Failed to fetch payments."
        });
    }
};


// =====================================================
// GET ONE PAYMENT - ADMIN
// GET /api/payments/admin/:id
// =====================================================
const getPaymentById = async (req, res) => {
    try {
        const { id } = req.params;

        const [payments] = await db.query(
            `SELECT
                p.id,
                p.booking_id,
                p.user_id,
                p.amount,
                p.payment_method,
                p.payment_status,
                p.transaction_reference,
                p.paid_at,
                p.created_at,

                b.booking_reference,
                b.booking_status,

                CONCAT(
                    u.first_name,
                    ' ',
                    u.last_name
                ) AS passenger_name,

                u.email AS passenger_email

             FROM payments p

             LEFT JOIN bookings b
                ON p.booking_id = b.id

             LEFT JOIN users u
                ON p.user_id = u.id

             WHERE p.id = ?`,
            [id]
        );

        if (payments.length === 0) {
            return res.status(404).json({
                message:
                    "Payment not found."
            });
        }

        return res.status(200).json({
            payment: payments[0]
        });

    } catch (error) {
        console.error(
            "Error fetching payment:",
            error
        );

        return res.status(500).json({
            message:
                "Failed to fetch payment."
        });
    }
};


// =====================================================
// EXPORTS
// =====================================================
module.exports = {
    createPayment,
    updatePaymentStatus,
    getUserPayments,
    getAllPayments,
    getPaymentById
};

