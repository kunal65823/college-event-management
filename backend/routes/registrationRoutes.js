const express = require("express");
const router = express.Router();

const {
  createRegistration,
  getMyRegistrations,
} = require("../controllers/registrationController");

const authMiddleware = require("../middleware/authMiddleware");

// Create a new registration
router.post("/", authMiddleware, createRegistration);

// Get registrations of the logged-in student
router.get("/my", authMiddleware, getMyRegistrations);

module.exports = router;