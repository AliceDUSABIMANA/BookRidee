    const express = require("express");

const router = express.Router();

const {
    getAllProvinces
} = require("../controllers/provinceController");

router.get("/test", (req, res) => {
    res.json({
        message: "Province route is working!"
    });
});

router.get("/", getAllProvinces);

module.exports = router;