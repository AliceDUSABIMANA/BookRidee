    const express = require("express");

const router = express.Router();

const {
    getTrips,
    searchTrips,
    getTripSeats,
    addTrip,
    updateTrip,
    updateTripStatus,
    deleteTrip
} = require("../controllers/tripController");

// =====================================================
// GET ALL SCHEDULED TRIPS
// =====================================================

router.get("/", getTrips);


// =====================================================
// SEARCH SCHEDULED TRIPS
// IMPORTANT: Keep this BEFORE /:id routes
// =====================================================
router.get("/search", searchTrips);

// =====================================================
// ADD TRIP
// =====================================================

router.post("/", addTrip);

// =====================================================
// UPDATE TRIP
// =====================================================

router.put("/:id", updateTrip);

// =====================================================
// UPDATE TRIP STATUS
// =====================================================

router.patch("/:id/status", updateTripStatus);

// =====================================================
// DELETE TRIP
// =====================================================

router.delete("/:id", deleteTrip);

// =====================================================
// GET SEATS FOR A TRIP
// =====================================================

router.get("/:trip_id/seats", getTripSeats);

module.exports = router;





