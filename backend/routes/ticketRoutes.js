   const express = require("express");

const router = express.Router();

const {
    createTicket,
    getTicketByBooking,
    getAllTickets
} = require("../controllers/ticketController");


// =====================================================
// CREATE DIGITAL TICKET
// =====================================================

router.post("/", createTicket);


// =====================================================
// ADMIN - GET ALL DIGITAL TICKETS
// IMPORTANT: KEEP THIS BEFORE /:booking_id
// =====================================================

router.get("/admin/all", getAllTickets);


// =====================================================
// GET DIGITAL TICKET BY BOOKING ID
// =====================================================

router.get("/:booking_id", getTicketByBooking);


module.exports = router;