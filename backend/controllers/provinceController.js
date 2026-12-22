const db = require("../config/db");

// Get all provinces
const getAllProvinces = async (req, res) => {
    try {
        const [rows] = await db.query(
            `SELECT id, name
             FROM provinces
             ORDER BY id`
        );

        res.json(rows);
    } catch (error) {
        console.error("Error fetching provinces:", error);

        res.status(500).json({
            message: "Failed to fetch provinces."
        });
    }
};

module.exports = {
    getAllProvinces
};