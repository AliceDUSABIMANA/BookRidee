 const express = require("express");

const router = express.Router();

const {
    createBooking,
    getUserBookings,
    getAllBookings,
    getBookingById,
    updateBookingStatus
} = require("../controllers/bookingController");

// =====================================================
// PASSENGER BOOKING ROUTES
// =====================================================

// Create booking
router.post("/", createBooking);

// Get passenger bookings
router.get("/user/:user_id", getUserBookings);


// =====================================================
// ADMIN BOOKING ROUTES
// =====================================================

// Get all bookings
router.get("/admin/all", getAllBookings);

// Get one booking
router.get("/admin/:id", getBookingById);

// Update booking status
router.patch("/admin/:id/status", updateBookingStatus);


module.exports = router;