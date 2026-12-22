const db = require("../config/db");

// Get districts by province
const getDistrictsByProvince = async (req, res) => {
    try {
        const { province_id } = req.params;

        const [rows] = await db.query(
            `SELECT id, name, province_id
             FROM districts
             WHERE province_id = ?
             ORDER BY name`,
            [province_id]
        );

        res.json(rows);
    } catch (error) {
        console.error("Error fetching districts:", error);

        res.status(500).json({
            message: "Failed to fetch districts."
        });
    }
};

module.exports = {
    getDistrictsByProvince
};