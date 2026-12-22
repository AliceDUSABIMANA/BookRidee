  
const express = require("express");

const router = express.Router();

const {
    createPayment,
    getUserPayments,
    getAllPayments,
    getPaymentById,
    updatePaymentStatus
} = require("../controllers/paymentController");

// =====================================================
// PASSENGER PAYMENT
// =====================================================

// Create payment
router.post("/", createPayment);

// Get payments for one passenger
router.get("/user/:user_id", getUserPayments);


// =====================================================
// PAYMENT STATUS
// =====================================================

// Update payment status
// Used by Passenger Dashboard after payment processing
router.patch("/:id/status", updatePaymentStatus);


// =====================================================
// ADMIN PAYMENT
// =====================================================

// Get all payments
router.get("/admin/all", getAllPayments);

// Get one payment
router.get("/admin/:id", getPaymentById);


// =====================================================
// DEBUG - SHOW REGISTERED PAYMENT ROUTES
// =====================================================

console.log(
    "PAYMENT ROUTES:",
    router.stack.map((layer) => ({
        path: layer.route ? layer.route.path : "middleware",
        methods: layer.route
            ? Object.keys(layer.route.methods)
            : []
    }))
);


module.exports = router;

