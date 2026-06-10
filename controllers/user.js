// controllers/user.js - User Controller Logic

const User = require("../models/User");
const bcrypt = require("bcrypt");
const auth = require("../auth");

// ============================================================
// POST /users/register
// - Validates that email and password are provided
// - Checks for duplicate email
// - Hashes the password with bcrypt (salt rounds: 10)
// - Saves the new user to the database
// Returns:
//   201 Created  - on success
//   400 Bad Request - on validation/duplicate errors
//   500 Internal Server Error - on unexpected failure
// ============================================================
module.exports.registerUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Basic validation
    if (!email || !password) {
      // 400 - Client sent incomplete data
      return res
        .status(400)
        .json({ message: "Email and password are required." });
    }

    // Check for duplicate email
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      // 400 - Business rule violation (duplicate resource)
      return res.status(400).json({ message: "Email already registered." });
    }

    // Hash password before storing
    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({ email, password: hashedPassword });
    await newUser.save();

    // 201 - A new resource was successfully created
    return res.status(201).json({ message: "Registered Successfully" });
  } catch (error) {
    // 500 - Unexpected server-side failure
    return res
      .status(500)
      .json({ message: "Internal server error.", error: error.message });
  }
};

// ============================================================
// POST /users/login
// - Finds user by email
// - Compares submitted password against the stored bcrypt hash
// - Issues a signed JWT on success
// Returns:
//   200 OK          - on success, includes { access: <token> }
//   404 Not Found   - email not in database
//   401 Unauthorized - password mismatch
//   500 Internal Server Error - on unexpected failure
// ============================================================
module.exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Look up the user by email
    const user = await User.findOne({ email });
    if (!user) {
      // 404 - The requested resource (user account) does not exist
      return res.status(404).json({ message: "User not found." });
    }

    // Verify the password
    const isPasswordCorrect = await bcrypt.compare(password, user.password);
    if (!isPasswordCorrect) {
      // 401 - Authentication failed (wrong credentials)
      return res.status(401).json({ message: "Incorrect email or password." });
    }

    // Generate and return the access token
    const accessToken = auth.createAccessToken(user);

    // 200 - Successful authentication
    return res.status(200).json({ access: accessToken });
  } catch (error) {
    // 500 - Unexpected server-side failure
    return res
      .status(500)
      .json({ message: "Internal server error.", error: error.message });
  }
};

// ============================================================
// GET /users/details  [Protected]
// - Retrieves user info from the decoded token (req.user.id)
// - Returns user document WITHOUT the password field
// Returns:
//   200 OK        - user details returned
//   404 Not Found - user ID from token no longer exists in DB
//   500 Internal Server Error - on unexpected failure
// ============================================================
module.exports.getProfile = async (req, res) => {
  try {
    // User ID comes from the verified JWT payload — NOT from req.body
    const userId = req.user.id;

    // Exclude the password field from the response for security
    const user = await User.findById(userId).select("-password");
    if (!user) {
      // 404 - Token is valid but user no longer exists in DB
      return res.status(404).json({ message: "User not found." });
    }

    // 200 - Resource found and returned successfully
    return res.status(200).json({ user });
  } catch (error) {
    // 500 - Unexpected server-side failure
    return res
      .status(500)
      .json({ message: "Internal server error.", error: error.message });
  }
};