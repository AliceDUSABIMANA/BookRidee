 const db = require("../config/db");

// =====================================================
// GET ALL VEHICLES
// =====================================================
const getVehicles = async (req, res) => {
    try {
        const [rows] = await db.query(
            `SELECT
                id,
                vehicle_number,
                vehicle_type,
                capacity,
                status,
                created_at,
                updated_at
             FROM vehicles
             ORDER BY id DESC`
        );

        res.status(200).json(rows);

    } catch (error) {
        console.error("Error fetching vehicles:", error);

        res.status(500).json({
            message: "Failed to fetch vehicles."
        });
    }
};



// =====================================================
// ADD VEHICLE
// =====================================================
const addVehicle = async (req, res) => {
    let connection;

    try {
        const {
            vehicle_number,
            vehicle_type,
            capacity,
            status
        } = req.body;

        if (!vehicle_number || !vehicle_type || !capacity) {
            return res.status(400).json({
                message: "Vehicle number, type and capacity are required."
            });
        }

        if (Number(capacity) <= 0) {
            return res.status(400).json({
                message: "Capacity must be greater than 0."
            });
        }

        // Check duplicate vehicle number
        const [existingVehicle] = await db.query(
            `SELECT id
             FROM vehicles
             WHERE vehicle_number = ?`,
            [vehicle_number]
        );

        if (existingVehicle.length > 0) {
            return res.status(409).json({
                message: "Vehicle number already exists."
            });
        }

        // ---------------------------------------------
        // Start transaction
        // ---------------------------------------------
        connection = await db.getConnection();
        await connection.beginTransaction();

        // ---------------------------------------------
        // Create vehicle
        // ---------------------------------------------
        const [result] = await connection.query(
            `INSERT INTO vehicles
            (
                vehicle_number,
                vehicle_type,
                capacity,
                status
            )
            VALUES (?, ?, ?, ?)`,
            [
                vehicle_number,
                vehicle_type,
                Number(capacity),
                status || "active"
            ]
        );

        const vehicleId = result.insertId;

        // ---------------------------------------------
        // Automatically create physical vehicle seats
        //
        // Example:
        // capacity = 18 -> seats 1 to 18
        // capacity = 30 -> seats 1 to 30
        // capacity = 50 -> seats 1 to 50
        // ---------------------------------------------
        const seatValues = [];

        for (
            let seatNumber = 1;
            seatNumber <= Number(capacity);
            seatNumber++
        ) {
            seatValues.push([
                vehicleId,
                String(seatNumber)
            ]);
        }

        if (seatValues.length > 0) {
            await connection.query(
                `INSERT INTO seats
                (
                    vehicle_id,
                    seat_number
                )
                VALUES ?`,
                [seatValues]
            );
        }

        await connection.commit();

        res.status(201).json({
            message: "Vehicle added successfully.",
            vehicle_id: vehicleId,
            seats_created: Number(capacity)
        });

    } catch (error) {
        console.error("Error adding vehicle:", error);

        if (connection) {
            try {
                await connection.rollback();
            } catch (rollbackError) {
                console.error("Rollback error:", rollbackError);
            }
        }

        res.status(500).json({
            message: "Failed to add vehicle."
        });

    } finally {
        if (connection) {
            connection.release();
        }
    }
};


// =====================================================
 

// =====================================================
// UPDATE VEHICLE
// =====================================================
const updateVehicle = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            vehicle_number,
            vehicle_type,
            capacity,
            status
        } = req.body;

        if (!vehicle_number || !vehicle_type || !capacity) {
            return res.status(400).json({
                message: "Vehicle number, type and capacity are required."
            });
        }

        if (Number(capacity) <= 0) {
            return res.status(400).json({
                message: "Capacity must be greater than 0."
            });
        }

        // Check vehicle exists
        const [vehicle] = await db.query(
            `SELECT id
             FROM vehicles
             WHERE id = ?`,
            [id]
        );

        if (vehicle.length === 0) {
            return res.status(404).json({
                message: "Vehicle not found."
            });
        }

        // Check duplicate vehicle number
        const [duplicate] = await db.query(
            `SELECT id
             FROM vehicles
             WHERE vehicle_number = ?
             AND id != ?`,
            [vehicle_number, id]
        );

        if (duplicate.length > 0) {
            return res.status(409).json({
                message: "Another vehicle already uses this vehicle number."
            });
        }

        await db.query(
            `UPDATE vehicles
             SET
                vehicle_number = ?,
                vehicle_type = ?,
                capacity = ?,
                status = ?,
                updated_at = CURRENT_TIMESTAMP
             WHERE id = ?`,
            [
                vehicle_number,
                vehicle_type,
                Number(capacity),
                status || "active",
                id
            ]
        );

        res.status(200).json({
            message: "Vehicle updated successfully."
        });

    } catch (error) {
        console.error("Error updating vehicle:", error);

        res.status(500).json({
            message: "Failed to update vehicle."
        });
    }
};


// =====================================================
// ACTIVATE / DEACTIVATE VEHICLE
// =====================================================
const updateVehicleStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!["active", "inactive"].includes(status)) {
            return res.status(400).json({
                message: "Status must be active or inactive."
            });
        }

        const [vehicle] = await db.query(
            `SELECT id
             FROM vehicles
             WHERE id = ?`,
            [id]
        );

        if (vehicle.length === 0) {
            return res.status(404).json({
                message: "Vehicle not found."
            });
        }

        await db.query(
            `UPDATE vehicles
             SET
                status = ?,
                updated_at = CURRENT_TIMESTAMP
             WHERE id = ?`,
            [status, id]
        );

        res.status(200).json({
            message: `Vehicle ${status === "active" ? "activated" : "deactivated"} successfully.`
        });

    } catch (error) {
        console.error("Error updating vehicle status:", error);

        res.status(500).json({
            message: "Failed to update vehicle status."
        });
    }
};


// =====================================================
// DELETE VEHICLE
// =====================================================
const deleteVehicle = async (req, res) => {
    try {
        const { id } = req.params;

        const [vehicle] = await db.query(
            `SELECT id
             FROM vehicles
             WHERE id = ?`,
            [id]
        );

        if (vehicle.length === 0) {
            return res.status(404).json({
                message: "Vehicle not found."
            });
        }

        await db.query(
            `DELETE FROM vehicles
             WHERE id = ?`,
            [id]
        );

        res.status(200).json({
            message: "Vehicle deleted successfully."
        });

    } catch (error) {
        console.error("Error deleting vehicle:", error);

        // This can happen if the vehicle is already
        // connected to trips/bookings through a foreign key.
        if (error.code === "ER_ROW_IS_REFERENCED_2") {
            return res.status(409).json({
                message:
                    "This vehicle cannot be deleted because it is already used by another record. Deactivate it instead."
            });
        }

        res.status(500).json({
            message: "Failed to delete vehicle."
        });
    }
};


module.exports = {
    getVehicles,
    addVehicle,
    updateVehicle,
    updateVehicleStatus,
    deleteVehicle
};