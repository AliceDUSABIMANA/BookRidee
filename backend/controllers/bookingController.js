  
const db = require("../config/db");
// =====================================================
// CREATE A NEW BOOKING
// =====================================================
   
// =====================================================
// CREATE A NEW BOOKING
// =====================================================
const createBooking = async (req, res) => {
    let connection;

    try {
        const {
            user_id,
            trip_id,
            seat_id,
            trip_seat_id
        } = req.body;

        console.log("=================================");
        console.log("CREATE BOOKING REQUEST");
        console.log("user_id:", user_id);
        console.log("trip_id:", trip_id);
        console.log("seat_id:", seat_id);
        console.log("trip_seat_id:", trip_seat_id);
        console.log("=================================");

        // =====================================================
        // VALIDATE USER AND TRIP
        // =====================================================

        if (!user_id || !trip_id) {
            return res.status(400).json({
                message:
                    "User ID and trip ID are required."
            });
        }

        // Passenger must select either trip_seat_id or seat_id
        if (!trip_seat_id && !seat_id) {
            return res.status(400).json({
                message:
                    "Please select a seat."
            });
        }

        // =====================================================
        // GET DATABASE CONNECTION
        // =====================================================

        connection = await db.getConnection();

        await connection.beginTransaction();

        // =====================================================
        // CHECK USER
        // =====================================================

        const [users] = await connection.query(
            `SELECT
                id,
                status
             FROM users
             WHERE id = ?
             FOR UPDATE`,
            [user_id]
        );

        if (users.length === 0) {
            await connection.rollback();

            return res.status(404).json({
                message: "User not found."
            });
        }

        if (users[0].status !== "active") {
            await connection.rollback();

            return res.status(403).json({
                message: "User account is inactive."
            });
        }

        // =====================================================
        // GET TRIP
        // =====================================================

        const [trips] = await connection.query(
            `SELECT
                id,
                vehicle_id,
                price,
                status
             FROM trips
             WHERE id = ?
             FOR UPDATE`,
            [trip_id]
        );

        if (trips.length === 0) {
            await connection.rollback();

            return res.status(404).json({
                message: "Trip not found."
            });
        }

        const trip = trips[0];

        if (trip.status !== "scheduled") {
            await connection.rollback();

            return res.status(400).json({
                message:
                    "This trip is not available for booking."
            });
        }

        // =====================================================
        // GET THE TRIP SEAT
        //
        // Prefer trip_seat_id because this identifies the
        // exact seat belonging to this trip.
        // =====================================================

        let tripSeat;

        if (trip_seat_id) {
            const [tripSeats] = await connection.query(
                `SELECT
                    id,
                    trip_id,
                    seat_number,
                    status
                 FROM trip_seats
                 WHERE id = ?
                 AND trip_id = ?
                 FOR UPDATE`,
                [
                    trip_seat_id,
                    trip_id
                ]
            );

            if (tripSeats.length === 0) {
                await connection.rollback();

                return res.status(404).json({
                    message:
                        "Selected trip seat was not found."
                });
            }

            tripSeat = tripSeats[0];

        } else {
            // -------------------------------------------------
            // Compatibility with old frontend
            // -------------------------------------------------

            const [possibleSeat] = await connection.query(
                `SELECT
                    ts.id,
                    ts.trip_id,
                    ts.seat_number,
                    ts.status
                 FROM trip_seats ts
                 INNER JOIN seats s
                     ON s.id = ?
                 AND s.vehicle_id = ?
                 AND s.seat_number = ts.seat_number
                 WHERE ts.trip_id = ?
                 FOR UPDATE`,
                [
                    seat_id,
                    trip.vehicle_id,
                    trip_id
                ]
            );

            if (possibleSeat.length === 0) {
                await connection.rollback();

                return res.status(404).json({
                    message:
                        "The selected seat does not belong to this trip."
                });
            }

            tripSeat = possibleSeat[0];
        }

        console.log(
            "TRIP SEAT FOUND:",
            tripSeat
        );

        // =====================================================
        // CHECK TRIP SEAT STATUS
        // =====================================================

        if (tripSeat.status !== "available") {
            await connection.rollback();

            return res.status(409).json({
                message:
                    "This seat is already booked for this trip."
            });
        }

        // =====================================================
        // FIND THE REAL VEHICLE SEAT
         // =console.log("DEBUG VEHICLE:", trip.vehicle_id);

console.log("DEBUG VEHICLE:", trip.vehicle_id);
console.log("DEBUG TRIP SEAT NUMBER:", tripSeat.seat_number);

const [vehicleSeats] = await connection.query(
    `SELECT id, vehicle_id, seat_number
     FROM seats
     WHERE id = ?
     AND vehicle_id = ?
     LIMIT 1
     FOR UPDATE`,
    [seat_id, trip.vehicle_id]
);

            
           
        if (vehicleSeats.length === 0) {
            await connection.rollback();

            return res.status(404).json({
                message:
                    "The selected vehicle seat was not found."
            });
        }

        const selectedSeat =
            vehicleSeats[0];

        console.log(
            "REAL VEHICLE SEAT:",
            selectedSeat
        );

        // =====================================================
        // VERIFY VEHICLE
        // =====================================================

        if (
            Number(selectedSeat.vehicle_id) !==
            Number(trip.vehicle_id)
        ) {
            await connection.rollback();

            return res.status(400).json({
                message:
                    "Selected seat does not belong to this trip's vehicle."
            });
        }

        // =====================================================
        // CHECK DUPLICATE BOOKING
        // =====================================================

        const [existingBooking] =
            await connection.query(
                `SELECT
                    id
                 FROM bookings
                 WHERE trip_id = ?
                 AND seat_id = ?
                 AND booking_status IN
                    ('pending', 'confirmed', 'completed')
                 LIMIT 1`,
                [
                    trip_id,
                    selectedSeat.id
                ]
            );

        if (existingBooking.length > 0) {
            await connection.rollback();

            return res.status(409).json({
                message:
                    "This seat is already booked for this trip."
            });
        }

        // =====================================================
        // GENERATE BOOKING REFERENCE
        // =====================================================

        const bookingReference =
            "BR-" +
            Date.now() +
            "-" +
            Math.floor(
                1000 + Math.random() * 9000
            );

        // =====================================================
        // CREATE BOOKING
        // =====================================================

        const [result] =
            await connection.query(
                `INSERT INTO bookings
                (
                    user_id,
                    trip_id,
                    seat_id,
                    booking_reference,
                    amount,
                    booking_status
                )
                VALUES (?, ?, ?, ?, ?, 'pending')`,
                [
                    Number(user_id),
                    Number(trip_id),
                    Number(selectedSeat.id),
                    bookingReference,
                    Number(trip.price)
                ]
            );

        // =====================================================
        // RESERVE TRIP SEAT
        // =====================================================

        const [seatUpdate] =
            await connection.query(
                `UPDATE trip_seats
                 SET status = 'booked'
                 WHERE id = ?
                 AND status = 'available'`,
                [tripSeat.id]
            );

        if (seatUpdate.affectedRows !== 1) {
            await connection.rollback();

            return res.status(409).json({
                message:
                    "This seat was just booked by another passenger. Please select another seat."
            });
        }

        // =====================================================
        // COMMIT
        // =====================================================

        await connection.commit();

        console.log(
            "BOOKING CREATED SUCCESSFULLY:",
            result.insertId
        );

        // =====================================================
        // RESPONSE
        // =====================================================

        return res.status(201).json({
            message:
                "Booking created successfully.",

            booking: {
                id: result.insertId,
                booking_reference:
                    bookingReference,
                user_id:
                    Number(user_id),
                trip_id:
                    Number(trip_id),
                seat_id:
                    Number(selectedSeat.id),
                trip_seat_id:
                    Number(tripSeat.id),
                seat_number:
                    selectedSeat.seat_number,
                amount:
                    Number(trip.price),
                booking_status:
                    "pending"
            }
        });

    } catch (error) {

        console.error(
            "================================="
        );

        console.error(
            "ERROR CREATING BOOKING"
        );

        console.error(
            "Message:",
            error.message
        );

        console.error(
            "Code:",
            error.code
        );

        console.error(
            "SQL Message:",
            error.sqlMessage
        );

        console.error(
            "SQL State:",
            error.sqlState
        );

        console.error(
            "================================="
        );

        if (connection) {
            try {
                await connection.rollback();
            } catch (rollbackError) {
                console.error(
                    "Rollback error:",
                    rollbackError
                );
            }
        }

        return res.status(500).json({
            message:
                error.sqlMessage ||
                error.message ||
                "Failed to create booking.",

            error_code:
                error.code || null
        });

    } finally {

        if (connection) {
            connection.release();
        }
    }
};


// =====================================================
// GET BOOKINGS FOR A PASSENGER
// =====================================================
const getUserBookings = async (req, res) => {
    try {
        const { user_id } = req.params;

        const [rows] = await db.query(
            `SELECT
                b.id,
                b.booking_reference,
                b.amount,
                b.booking_status,
                b.booked_at,

                t.id AS trip_id,
                t.travel_date,
                t.departure_time,
                t.arrival_time,

                od.name AS origin,
                dd.name AS destination,

                v.vehicle_number,
                v.vehicle_type,

                s.seat_number,

                ts.status AS trip_seat_status

             FROM bookings b

             INNER JOIN trips t
                 ON b.trip_id = t.id

             INNER JOIN districts od
                 ON t.origin_district_id = od.id

             INNER JOIN districts dd
                 ON t.destination_district_id = dd.id

             INNER JOIN vehicles v
                 ON t.vehicle_id = v.id

             INNER JOIN seats s
                 ON b.seat_id = s.id

             LEFT JOIN trip_seats ts
                 ON ts.trip_id = b.trip_id
                 AND ts.seat_number = s.seat_number

             WHERE b.user_id = ?

             ORDER BY b.booked_at DESC`,
            [user_id]
        );

        res.status(200).json(rows);

    } catch (error) {
        console.error("Error fetching user bookings:", error);

        res.status(500).json({
            message: "Failed to fetch bookings."
        });
    }
};


// =====================================================
// ADMIN - GET ALL BOOKINGS
// =====================================================
const getAllBookings = async (req, res) => {
    try {
        const [rows] = await db.query(
            `SELECT
                b.id,
                b.booking_reference,
                b.amount,
                b.booking_status,
                b.booked_at,

                u.id AS passenger_id,
                CONCAT(u.first_name, ' ', u.last_name) AS passenger_name,
                u.email AS passenger_email,
                u.phone AS passenger_phone,

                t.id AS trip_id,
                t.travel_date,
                t.departure_time,
                t.arrival_time,

                od.name AS origin,
                dd.name AS destination,

                v.id AS vehicle_id,
                v.vehicle_number,
                v.vehicle_type,

                s.id AS seat_id,
                s.seat_number,

                ts.status AS trip_seat_status,

                p.payment_status,
                p.payment_method,
                p.transaction_reference,
                p.paid_at

             FROM bookings b

             INNER JOIN users u
                 ON b.user_id = u.id

             INNER JOIN trips t
                 ON b.trip_id = t.id

             INNER JOIN districts od
                 ON t.origin_district_id = od.id

             INNER JOIN districts dd
                 ON t.destination_district_id = dd.id

             INNER JOIN vehicles v
                 ON t.vehicle_id = v.id

             INNER JOIN seats s
                 ON b.seat_id = s.id

             LEFT JOIN trip_seats ts
                 ON ts.trip_id = b.trip_id
                 AND ts.seat_number = s.seat_number

             LEFT JOIN payments p
                 ON p.id = (
                     SELECT p2.id
                     FROM payments p2
                     WHERE p2.booking_id = b.id
                     ORDER BY p2.id DESC
                     LIMIT 1
                 )

             ORDER BY b.booked_at DESC`
        );

        res.status(200).json(rows);

    } catch (error) {
        console.error("Error fetching all bookings:", error);

        res.status(500).json({
            message: "Failed to fetch bookings."
        });
    }
};


// =====================================================
// ADMIN - GET ONE BOOKING
// =====================================================
const getBookingById = async (req, res) => {
    try {
        const { id } = req.params;

        const [rows] = await db.query(
            `SELECT
                b.id,
                b.booking_reference,
                b.amount,
                b.booking_status,
                b.booked_at,

                u.id AS passenger_id,
                CONCAT(u.first_name, ' ', u.last_name) AS passenger_name,
                u.email AS passenger_email,
                u.phone AS passenger_phone,

                t.id AS trip_id,
                t.travel_date,
                t.departure_time,
                t.arrival_time,

                od.name AS origin,
                dd.name AS destination,

                v.id AS vehicle_id,
                v.vehicle_number,
                v.vehicle_type,

                s.id AS seat_id,
                s.seat_number,

                ts.status AS trip_seat_status,

                p.payment_status,
                p.payment_method,
                p.transaction_reference,
                p.paid_at

             FROM bookings b

             INNER JOIN users u
                 ON b.user_id = u.id

             INNER JOIN trips t
                 ON b.trip_id = t.id

             INNER JOIN districts od
                 ON t.origin_district_id = od.id

             INNER JOIN districts dd
                 ON t.destination_district_id = dd.id

             INNER JOIN vehicles v
                 ON t.vehicle_id = v.id

             INNER JOIN seats s
                 ON b.seat_id = s.id

             LEFT JOIN trip_seats ts
                 ON ts.trip_id = b.trip_id
                 AND ts.seat_number = s.seat_number

             LEFT JOIN payments p
                 ON p.id = (
                     SELECT p2.id
                     FROM payments p2
                     WHERE p2.booking_id = b.id
                     ORDER BY p2.id DESC
                     LIMIT 1
                 )

             WHERE b.id = ?
             LIMIT 1`,
            [id]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                message: "Booking not found."
            });
        }

        res.status(200).json(rows[0]);

    } catch (error) {
        console.error("Error fetching booking:", error);

        res.status(500).json({
            message: "Failed to fetch booking."
        });
    }
};


// =====================================================
// ADMIN - UPDATE BOOKING STATUS
// =====================================================
const updateBookingStatus = async (req, res) => {
    let connection;

    try {
        const { id } = req.params;
        const { booking_status } = req.body;

        const allowedStatuses = [
            "pending",
            "confirmed",
            "cancelled",
            "completed"
        ];

        // Validate status
        if (!booking_status) {
            return res.status(400).json({
                message: "Booking status is required."
            });
        }

        if (!allowedStatuses.includes(booking_status)) {
            return res.status(400).json({
                message: "Invalid booking status."
            });
        }

        connection = await db.getConnection();

        await connection.beginTransaction();

        // =====================================================
        // GET BOOKING + SEAT INFORMATION
        // =====================================================
        const [bookings] = await connection.query(
            `SELECT
                b.id,
                b.trip_id,
                b.seat_id,
                b.booking_status,
                s.seat_number
             FROM bookings b
             INNER JOIN seats s
                 ON b.seat_id = s.id
             WHERE b.id = ?
             FOR UPDATE`,
            [id]
        );

        if (bookings.length === 0) {
            await connection.rollback();

            return res.status(404).json({
                message: "Booking not found."
            });
        }

        const booking = bookings[0];

        // =====================================================
        // UPDATE BOOKING STATUS
        // =====================================================
        await connection.query(
            `UPDATE bookings
             SET booking_status = ?
             WHERE id = ?`,
            [
                booking_status,
                id
            ]
        );

        // =====================================================
        // RELEASE SEAT WHEN BOOKING IS CANCELLED
        // =====================================================
        if (
            booking_status === "cancelled" &&
            booking.booking_status !== "cancelled"
        ) {
            await connection.query(
                `UPDATE trip_seats
                 SET status = 'available'
                 WHERE trip_id = ?
                 AND seat_number = ?`,
                [
                    booking.trip_id,
                    booking.seat_number
                ]
            );
        }

        // =====================================================
        // RESERVE SEAT AGAIN IF A CANCELLED BOOKING IS REOPENED
        // =====================================================
        if (
            booking.booking_status === "cancelled" &&
            booking_status !== "cancelled"
        ) {
            const [tripSeats] = await connection.query(
                `SELECT id, status
                 FROM trip_seats
                 WHERE trip_id = ?
                 AND seat_number = ?
                 FOR UPDATE`,
                [
                    booking.trip_id,
                    booking.seat_number
                ]
            );

            if (tripSeats.length > 0) {
                if (tripSeats[0].status === "available") {
                    await connection.query(
                        `UPDATE trip_seats
                         SET status = 'booked'
                         WHERE id = ?`,
                        [tripSeats[0].id]
                    );
                } else {
                    await connection.rollback();

                    return res.status(409).json({
                        message: "This seat is already booked by another booking."
                    });
                }
            }
        }

        await connection.commit();

        res.status(200).json({
            message: "Booking status updated successfully.",
            booking: {
                id: Number(id),
                booking_status
            }
        });

    } catch (error) {
        console.error("Error updating booking status:", error);

        if (connection) {
            try {
                await connection.rollback();
            } catch (rollbackError) {
                console.error(
                    "Rollback error:",
                    rollbackError
                );
            }
        }

        res.status(500).json({
            message: "Failed to update booking status."
        });

    } finally {
        if (connection) {
            connection.release();
        }
    }
};


// =====================================================
// EXPORT FUNCTIONS
// =====================================================
module.exports = {
    createBooking,
    getUserBookings,
    getAllBookings,
    getBookingById,
    updateBookingStatus
};

   