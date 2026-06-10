// routes/user.js - User Router

const express = require("express");
const router = express.Router();
const userController = require("../controllers/user");
const { verify } = require("../auth");

// POST /users/register - Public: no token needed to create an account
router.post("/register", userController.registerUser);

// POST /users/login - Public: submit credentials to receive a JWT
router.post("/login", userController.loginUser);

// GET /users/details - Protected: requires a valid Bearer token
router.get("/details", verify, userController.getProfile);

module.exports = router;