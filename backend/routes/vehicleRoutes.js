  const express = require("express");

const router = express.Router();

const {
    getVehicles,
    addVehicle,
    updateVehicle,
    updateVehicleStatus,
    deleteVehicle
} = require("../controllers/vehicleController");


// GET all vehicles
router.get("/", getVehicles);


// ADD vehicle
router.post("/", addVehicle);


// UPDATE vehicle
router.put("/:id", updateVehicle);


// ACTIVATE / DEACTIVATE vehicle
router.patch("/:id/status", updateVehicleStatus);


// DELETE vehicle
router.delete("/:id", deleteVehicle);


module.exports = router;