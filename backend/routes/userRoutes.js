      const express = require("express");
const router = express.Router();
  const {
    registerUser,
    loginUser,
    forgotPassword
} = require("../controllers/userController");


// Test user routes
router.get("/test", (req, res) => {
    res.json({
        message: "User routes are connected!"
    });
});

// Register passenger
router.post("/register", registerUser);

// Login user
router.post("/login", loginUser);

// Forgot password
router.post("/forgot-password", forgotPassword);


module.exports = router;