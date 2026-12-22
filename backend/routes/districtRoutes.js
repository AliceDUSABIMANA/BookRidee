 const express = require("express");
const router = express.Router();

const {
    getDistrictsByProvince
} = require("../controllers/districtController");

router.get("/province/:province_id", getDistrictsByProvince);

module.exports = router;