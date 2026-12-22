 const db = require("../config/db");

// =====================================================
// CREATE DIGITAL TICKET
// =====================================================

const createTicket = async (req, res) => {
    try {
        const { booking_id } = req.body;

        if (!booking_id) {
            return res.status(400).json({
                message: "Booking ID is required."
            });
        }

        // Check whether booking exists
        const [bookings] = await db.query(
            `
            SELECT
                id,
                booking_status
            FROM bookings
            WHERE id = ?
            LIMIT 1
            `,
            [booking_id]
        );

        if (bookings.length === 0) {
            return res.status(404).json({
                message: "Booking not found."
            });
        }

        const booking = bookings[0];

        // Ticket can only be created for confirmed/completed booking
        if (
            booking.booking_status !== "confirmed" &&
            booking.booking_status !== "completed"
        ) {
            return res.status(400).json({
                message:
                    "A digital ticket can only be created for a confirmed or completed booking."
            });
        }

        // Check whether ticket already exists
        const [existingTickets] = await db.query(
            `
            SELECT
                id,
                booking_id,
                ticket_number,
                ticket_status,
                issued_at
            FROM digital_tickets
            WHERE booking_id = ?
            LIMIT 1
            `,
            [booking_id]
        );

        if (existingTickets.length > 0) {
            return res.status(200).json({
                message: "Digital ticket already exists.",
                ticket: existingTickets[0]
            });
        }

        // Generate ticket number
        const ticketNumber = "BR-TKT-" + Date.now();

        // Create ticket
        const [result] = await db.query(
            `
            INSERT INTO digital_tickets
            (
                booking_id,
                ticket_number,
                ticket_status
            )
            VALUES (?, ?, 'active')
            `,
            [
                booking_id,
                ticketNumber
            ]
        );

        // Get created ticket
        const [tickets] = await db.query(
            `
            SELECT
                id,
                booking_id,
                ticket_number,
                ticket_status,
                issued_at,
                used_at,
                created_at,
                updated_at
            FROM digital_tickets
            WHERE id = ?
            LIMIT 1
            `,
            [result.insertId]
        );

        return res.status(201).json({
            message: "Digital ticket created successfully.",
            ticket: tickets[0]
        });

    } catch (error) {
        console.error(
            "Error creating digital ticket:",
            error
        );

        return res.status(500).json({
            message: "Failed to create digital ticket.",
            error: error.message
        });
    }
};


// =====================================================
// GET DIGITAL TICKET BY BOOKING ID
// =====================================================

const getTicketByBooking = async (req, res) => {
    try {
        const { booking_id } = req.params;

        const [tickets] = await db.query(
            `
            SELECT

                -- DIGITAL TICKET
                dt.id,
                dt.booking_id,
                dt.ticket_number,
                dt.ticket_status,
                dt.issued_at,
                dt.used_at,
                dt.created_at,
                dt.updated_at,

                -- BOOKING
                b.booking_reference,
                b.amount,
                b.booking_status,
                b.booked_at,

                -- PASSENGER
                u.id AS user_id,
                u.first_name,
                u.last_name,
                u.email,
                u.phone,

                -- TRIP
                t.id AS trip_id,
                t.travel_date,
                t.departure_time,
                t.arrival_time,
                t.price,

                -- ORIGIN DISTRICT
                od.name AS origin,

                -- DESTINATION DISTRICT
                dd.name AS destination,

                -- SEAT
                s.id AS seat_id,
                s.seat_number

            FROM digital_tickets dt

            INNER JOIN bookings b
                ON dt.booking_id = b.id

            INNER JOIN users u
                ON b.user_id = u.id

            INNER JOIN trips t
                ON b.trip_id = t.id

            INNER JOIN districts od
                ON t.origin_district_id = od.id

            INNER JOIN districts dd
                ON t.destination_district_id = dd.id

            INNER JOIN seats s
                ON b.seat_id = s.id

            WHERE dt.booking_id = ?

            LIMIT 1
            `,
            [booking_id]
        );

        if (tickets.length === 0) {
            return res.status(404).json({
                message:
                    "Digital ticket not found for this booking."
            });
        }

        return res.status(200).json(tickets[0]);

    } catch (error) {
        console.error(
            "Error getting digital ticket:",
            error
        );

        return res.status(500).json({
            message: "Failed to retrieve digital ticket."
        });
    }
};


// =====================================================
// GET ALL DIGITAL TICKETS - ADMIN
// =====================================================

const getAllTickets = async (req, res) => {
    try {
        const [tickets] = await db.query(
            `
            SELECT

                -- DIGITAL TICKET
                dt.id,
                dt.booking_id,
                dt.ticket_number,
                dt.ticket_status,
                dt.issued_at,
                dt.used_at,
                dt.created_at,
                dt.updated_at,

                -- BOOKING
                b.booking_reference,
                b.amount,
                b.booking_status,
                b.booked_at,

                -- PASSENGER
                u.id AS user_id,
                CONCAT(
                    u.first_name,
                    ' ',
                    u.last_name
                ) AS passenger_name,
                u.first_name,
                u.last_name,
                u.email,
                u.phone,

                -- TRIP
                t.id AS trip_id,
                t.travel_date,
                t.departure_time,
                t.arrival_time,
                t.price,

                -- ROUTE
                od.name AS origin,
                dd.name AS destination,

                -- SEAT
                s.id AS seat_id,
                s.seat_number,

                -- PAYMENT
                p.payment_status,
                p.payment_method,
                p.transaction_reference,
                p.paid_at

            FROM digital_tickets dt

            INNER JOIN bookings b
                ON dt.booking_id = b.id

            INNER JOIN users u
                ON b.user_id = u.id

            INNER JOIN trips t
                ON b.trip_id = t.id

            INNER JOIN districts od
                ON t.origin_district_id = od.id

            INNER JOIN districts dd
                ON t.destination_district_id = dd.id

            INNER JOIN seats s
                ON b.seat_id = s.id

            LEFT JOIN payments p
                ON p.booking_id = b.id
                AND p.payment_status = 'successful'

            ORDER BY dt.created_at DESC
            `
        );

        return res.status(200).json({
            tickets
        });

    } catch (error) {
        console.error(
            "Error fetching all digital tickets:",
            error
        );

        return res.status(500).json({
            message: "Failed to fetch digital tickets."
        });
    }
};


// =====================================================
// EXPORT
// =====================================================

module.exports = {
    createTicket,
    getTicketByBooking,
    getAllTickets
};