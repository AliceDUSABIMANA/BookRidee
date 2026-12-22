 const express = require("express");

const router = express.Router();

const {
    getDashboardStatistics,
    getPassengers,
    getReports
} = require("../controllers/adminController");

// =====================================================
// DASHBOARD STATISTICS
// =====================================================

router.get(
    "/dashboard-statistics",
    getDashboardStatistics
);

// =====================================================
// PASSENGERS
// =====================================================

router.get(
    "/passengers",
    getPassengers
);

// =====================================================
// REPORTS
// =====================================================

router.get(
    "/reports",
    getReports
);

module.exports = router;