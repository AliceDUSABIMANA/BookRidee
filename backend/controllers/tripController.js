 const db = require("../config/db");

// =====================================================
// GET ALL SCHEDULED TRIPS
// =====================================================

const getTrips = async (req, res) => {
    try {
        const [rows] = await db.query(
            `SELECT
                t.id,
                t.vehicle_id,

                v.vehicle_number,
                v.vehicle_type,
                v.capacity AS total_seats,

                t.origin_district_id,
                od.name AS origin,

                t.destination_district_id,
                dd.name AS destination,

                t.travel_date,
                t.departure_time,
                t.arrival_time,
                t.price,
                t.status,

                (
                    SELECT COUNT(*)
                    FROM trip_seats ts
                    WHERE ts.trip_id = t.id
                    AND ts.status = 'available'
                ) AS available_seats

             FROM trips t

             INNER JOIN vehicles v
                ON t.vehicle_id = v.id

             INNER JOIN districts od
                ON t.origin_district_id = od.id

             INNER JOIN districts dd
                ON t.destination_district_id = dd.id

             WHERE t.status = 'scheduled'

             ORDER BY t.travel_date, t.departure_time`
        );

        res.status(200).json(rows);

    } catch (error) {
        console.error("Error fetching scheduled trips:", error);

        res.status(500).json({
            message: "Failed to fetch scheduled trips."
        });
    }
};


// =====================================================
// SEARCH SCHEDULED TRIPS
// =====================================================

const searchTrips = async (req, res) => {
    try {
        const {
            origin_district_id,
            destination_district_id,
            travel_date
        } = req.query;

        let query = `
            SELECT
                t.id,
                t.vehicle_id,

                v.vehicle_number,
                v.vehicle_type,
                v.capacity AS total_seats,

                t.origin_district_id,
                od.name AS origin,

                t.destination_district_id,
                dd.name AS destination,

                t.travel_date,
                t.departure_time,
                t.arrival_time,
                t.price,
                t.status,

                (
                    SELECT COUNT(*)
                    FROM trip_seats ts
                    WHERE ts.trip_id = t.id
                    AND ts.status = 'available'
                ) AS available_seats

            FROM trips t

            INNER JOIN vehicles v
                ON t.vehicle_id = v.id

            INNER JOIN districts od
                ON t.origin_district_id = od.id

            INNER JOIN districts dd
                ON t.destination_district_id = dd.id

            WHERE t.status = 'scheduled'
        `;

        const params = [];

        // ---------------------------------------------
        // Filter by origin district
        // ---------------------------------------------

        if (origin_district_id) {
            query += ` AND t.origin_district_id = ?`;
            params.push(origin_district_id);
        }

        // ---------------------------------------------
        // Filter by destination district
        // ---------------------------------------------

        if (destination_district_id) {
            query += ` AND t.destination_district_id = ?`;
            params.push(destination_district_id);
        }

        // ---------------------------------------------
        // Filter by travel date
        // ---------------------------------------------

        if (travel_date) {
            query += ` AND DATE(t.travel_date) = ?`;
            params.push(travel_date);
        }

        query += `
            ORDER BY t.travel_date, t.departure_time
        `;

        const [rows] = await db.query(query, params);

        res.status(200).json(rows);

    } catch (error) {
        console.error("Error searching trips:", error);

        res.status(500).json({
            message: "Failed to search trips."
        });
    }
};


// =====================================================
// GET SEATS FOR A SPECIFIC TRIP
// =====================================================

const getTripSeats = async (req, res) => {
    try {
        const { trip_id } = req.params;

        // ---------------------------------------------
        // Get the trip and its vehicle
        // ---------------------------------------------

        const [trips] = await db.query(
            `SELECT
                t.id,
                t.vehicle_id,
                v.capacity
             FROM trips t
             INNER JOIN vehicles v
                 ON t.vehicle_id = v.id
             WHERE t.id = ?`,
            [trip_id]
        );

        if (trips.length === 0) {
            return res.status(404).json({
                message: "Trip not found."
            });
        }

        const vehicleId = trips[0].vehicle_id;

        // ---------------------------------------------
        // Get trip seats and the real physical seat ID
        // ---------------------------------------------

        const [rows] = await db.query(
            `SELECT
                ts.id AS trip_seat_id,
                s.id AS seat_id,
                ts.trip_id,
                ts.seat_number,
                ts.status
             FROM trip_seats ts
             LEFT JOIN seats s
                ON s.vehicle_id = ?
                AND CONVERT(s.seat_number USING utf8mb4)
                    = CONVERT(CAST(ts.seat_number AS CHAR) USING utf8mb4)
             WHERE ts.trip_id = ?
             ORDER BY ts.seat_number`,
            [vehicleId, trip_id]
        );

        if (rows.length === 0) {
            return res.status(200).json([]);
        }

        res.status(200).json(rows);

     } catch (error) {
    console.error("=================================");
    console.error("GET TRIP SEATS ERROR:");
    console.error(error);
    console.error("=================================");

    res.status(500).json({
        message: "Failed to fetch trip seats.",
        error: error.message,
        code: error.code,
        sqlMessage: error.sqlMessage
    });
}
}

// =====================================================
// ADD TRIP
// =====================================================

const addTrip = async (req, res) => {
    try {
        const {
            vehicle_id,
            origin_district_id,
            destination_district_id,
            travel_date,
            departure_time,
            arrival_time,
            price,
            status
        } = req.body;

        // ---------------------------------------------
        // Validate required fields
        // ---------------------------------------------

        if (
            !vehicle_id ||
            !origin_district_id ||
            !destination_district_id ||
            !travel_date ||
            !departure_time ||
            !arrival_time ||
            price === undefined ||
            price === null
        ) {
            return res.status(400).json({
                message: "All trip fields are required."
            });
        }

        // ---------------------------------------------
        // Origin and destination cannot be same
        // ---------------------------------------------

        if (
            Number(origin_district_id) ===
            Number(destination_district_id)
        ) {
            return res.status(400).json({
                message:
                    "Origin and destination must be different."
            });
        }

        // ---------------------------------------------
        // Price validation
        // ---------------------------------------------

        if (Number(price) <= 0) {
            return res.status(400).json({
                message: "Price must be greater than 0."
            });
        }

        // ---------------------------------------------
        // Check vehicle and get capacity
        // ---------------------------------------------

        const [vehicle] = await db.query(
            `SELECT
                id,
                capacity
             FROM vehicles
             WHERE id = ?
             AND status = 'active'`,
            [vehicle_id]
        );

        if (vehicle.length === 0) {
            return res.status(400).json({
                message:
                    "Selected vehicle does not exist or is inactive."
            });
        }

        const capacity = Number(vehicle[0].capacity);

        if (
            !Number.isInteger(capacity) ||
            capacity <= 0
        ) {
            return res.status(400).json({
                message:
                    "Selected vehicle has an invalid capacity."
            });
        }

        // ---------------------------------------------
        // Check districts exist
        // ---------------------------------------------

        const [districts] = await db.query(
            `SELECT id
             FROM districts
             WHERE id IN (?, ?)`,
            [
                origin_district_id,
                destination_district_id
            ]
        );

        if (districts.length !== 2) {
            return res.status(400).json({
                message:
                    "Invalid origin or destination district."
            });
        }

        // ---------------------------------------------
        // Check duplicate trip
        // ---------------------------------------------

        const [existingTrip] = await db.query(
            `SELECT id
             FROM trips
             WHERE vehicle_id = ?
             AND travel_date = ?
             AND departure_time = ?`,
            [
                vehicle_id,
                travel_date,
                departure_time
            ]
        );

        if (existingTrip.length > 0) {
            return res.status(409).json({
                message:
                    "A trip already exists for this vehicle at this date and departure time."
            });
        }

        // ---------------------------------------------
        // Create trip
        // ---------------------------------------------

        const [result] = await db.query(
            `INSERT INTO trips
            (
                vehicle_id,
                origin_district_id,
                destination_district_id,
                travel_date,
                departure_time,
                arrival_time,
                price,
                status
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                vehicle_id,
                origin_district_id,
                destination_district_id,
                travel_date,
                departure_time,
                arrival_time,
                Number(price),
                status || "scheduled"
            ]
        );

        const tripId = result.insertId;

        // ---------------------------------------------
        // Automatically create trip seats
        //
        // Example:
        // capacity = 45
        // seats = 1,2,3,...45
        // ---------------------------------------------

        const seatValues = [];

        for (
            let seatNumber = 1;
            seatNumber <= capacity;
            seatNumber++
        ) {
            seatValues.push([
                tripId,
                seatNumber,
                "available"
            ]);
        }

        if (seatValues.length > 0) {
            await db.query(
                `INSERT INTO trip_seats
                (
                    trip_id,
                    seat_number,
                    status
                )
                VALUES ?`,
                [seatValues]
            );
        }

        res.status(201).json({
            message: "Trip added successfully.",
            trip_id: tripId,
            seats_created: capacity
        });

    } catch (error) {
        console.error("Error adding trip:", error);

        res.status(500).json({
            message: "Failed to add trip."
        });
    }
};


// =====================================================
// UPDATE TRIP
// =====================================================

const updateTrip = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            vehicle_id,
            origin_district_id,
            destination_district_id,
            travel_date,
            departure_time,
            arrival_time,
            price,
            status
        } = req.body;

        // ---------------------------------------------
        // Validate required fields
        // ---------------------------------------------

        if (
            !vehicle_id ||
            !origin_district_id ||
            !destination_district_id ||
            !travel_date ||
            !departure_time ||
            !arrival_time ||
            price === undefined ||
            price === null
        ) {
            return res.status(400).json({
                message: "All trip fields are required."
            });
        }

        // ---------------------------------------------
        // Origin and destination cannot be same
        // ---------------------------------------------

        if (
            Number(origin_district_id) ===
            Number(destination_district_id)
        ) {
            return res.status(400).json({
                message:
                    "Origin and destination must be different."
            });
        }

        // ---------------------------------------------
        // Price validation
        // ---------------------------------------------

        if (Number(price) <= 0) {
            return res.status(400).json({
                message: "Price must be greater than 0."
            });
        }

        // ---------------------------------------------
        // Check trip exists
        // ---------------------------------------------

        const [trip] = await db.query(
            `SELECT id
             FROM trips
             WHERE id = ?`,
            [id]
        );

        if (trip.length === 0) {
            return res.status(404).json({
                message: "Trip not found."
            });
        }

        // ---------------------------------------------
        // Check vehicle
        // ---------------------------------------------

        const [vehicle] = await db.query(
            `SELECT
                id,
                capacity
             FROM vehicles
             WHERE id = ?
             AND status = 'active'`,
            [vehicle_id]
        );

        if (vehicle.length === 0) {
            return res.status(400).json({
                message:
                    "Selected vehicle does not exist or is inactive."
            });
        }

        const capacity = Number(vehicle[0].capacity);

        if (
            !Number.isInteger(capacity) ||
            capacity <= 0
        ) {
            return res.status(400).json({
                message:
                    "Selected vehicle has an invalid capacity."
            });
        }

        // ---------------------------------------------
        // Check duplicate trip
        // ---------------------------------------------

        const [existingTrip] = await db.query(
            `SELECT id
             FROM trips
             WHERE vehicle_id = ?
             AND travel_date = ?
             AND departure_time = ?
             AND id != ?`,
            [
                vehicle_id,
                travel_date,
                departure_time,
                id
            ]
        );

        if (existingTrip.length > 0) {
            return res.status(409).json({
                message:
                    "Another trip already uses this vehicle at this date and departure time."
            });
        }

        // ---------------------------------------------
        // Update trip
        // ---------------------------------------------

        await db.query(
            `UPDATE trips
             SET
                vehicle_id = ?,
                origin_district_id = ?,
                destination_district_id = ?,
                travel_date = ?,
                departure_time = ?,
                arrival_time = ?,
                price = ?,
                status = ?
             WHERE id = ?`,
            [
                vehicle_id,
                origin_district_id,
                destination_district_id,
                travel_date,
                departure_time,
                arrival_time,
                Number(price),
                status || "scheduled",
                id
            ]
        );

        // ---------------------------------------------
        // Make sure this trip has seats
        //
        // Existing seats are preserved.
        // Missing seats are added automatically.
        // ---------------------------------------------

        const [existingSeats] = await db.query(
            `SELECT seat_number
             FROM trip_seats
             WHERE trip_id = ?`,
            [id]
        );

        const existingSeatNumbers = new Set(
            existingSeats.map(
                seat => Number(seat.seat_number)
            )
        );

        const newSeats = [];

        for (
            let seatNumber = 1;
            seatNumber <= capacity;
            seatNumber++
        ) {
            if (
                !existingSeatNumbers.has(seatNumber)
            ) {
                newSeats.push([
                    id,
                    seatNumber,
                    "available"
                ]);
            }
        }

        if (newSeats.length > 0) {
            await db.query(
                `INSERT INTO trip_seats
                (
                    trip_id,
                    seat_number,
                    status
                )
                VALUES ?`,
                [newSeats]
            );
        }

        // ---------------------------------------------
        // Remove seats above new capacity
        // ONLY if they are available.
        //
        // Booked seats are preserved.
        // ---------------------------------------------

        await db.query(
            `DELETE FROM trip_seats
             WHERE trip_id = ?
             AND seat_number > ?
             AND status = 'available'`,
            [
                id,
                capacity
            ]
        );

        res.status(200).json({
            message: "Trip updated successfully."
        });

    } catch (error) {
        console.error("Error updating trip:", error);

        res.status(500).json({
            message: "Failed to update trip."
        });
    }
};


// =====================================================
// UPDATE TRIP STATUS
// =====================================================

const updateTripStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const allowedStatuses = [
            "scheduled",
            "cancelled",
            "completed"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid trip status."
            });
        }

        const [trip] = await db.query(
            `SELECT id
             FROM trips
             WHERE id = ?`,
            [id]
        );

        if (trip.length === 0) {
            return res.status(404).json({
                message: "Trip not found."
            });
        }

        await db.query(
            `UPDATE trips
             SET status = ?
             WHERE id = ?`,
            [
                status,
                id
            ]
        );

        res.status(200).json({
            message:
                `Trip status changed to ${status}.`
        });

    } catch (error) {
        console.error(
            "Error updating trip status:",
            error
        );

        res.status(500).json({
            message:
                "Failed to update trip status."
        });
    }
};


// =====================================================
// DELETE TRIP
// =====================================================

const deleteTrip = async (req, res) => {
    try {
        const { id } = req.params;

        const [trip] = await db.query(
            `SELECT id
             FROM trips
             WHERE id = ?`,
            [id]
        );

        if (trip.length === 0) {
            return res.status(404).json({
                message: "Trip not found."
            });
        }

        await db.query(
            `DELETE FROM trips
             WHERE id = ?`,
            [id]
        );

        res.status(200).json({
            message: "Trip deleted successfully."
        });

    } catch (error) {
        console.error(
            "Error deleting trip:",
            error
        );

        if (
            error.code === "ER_ROW_IS_REFERENCED_2" ||
            error.code === "ER_ROW_IS_REFERENCED"
        ) {
            return res.status(409).json({
                message:
                    "This trip cannot be deleted because it is already used by another record. Cancel or complete the trip instead."
            });
        }

        res.status(500).json({
            message: "Failed to delete trip."
        });
    }
};


// =====================================================
// EXPORT FUNCTIONS
// =====================================================

module.exports = {
    getTrips,
    searchTrips,
    getTripSeats,
    addTrip,
    updateTrip,
    updateTripStatus,
    deleteTrip
};

