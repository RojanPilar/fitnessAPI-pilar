// controllers/workout.js - Workout Controller Logic

const Workout = require("../models/Workout");

// ============================================================
// POST /workouts/addWorkout  [Protected]
// - userId is taken from req.user.id (JWT payload) — NOT req.body
// - Creates a new workout document for the logged-in user
// Returns:
//   201 Created             - workout saved successfully
//   400 Bad Request         - missing required fields
//   500 Internal Server Error - on unexpected failure
// ============================================================
module.exports.addWorkout = async (req, res) => {
  try {
    const { name, duration } = req.body;

    // Validate required fields
    if (!name || !duration) {
      // 400 - Client omitted required fields
      return res
        .status(400)
        .json({ message: "Workout name and duration are required." });
    }

    // userId sourced strictly from the verified JWT — never from req.body
    const newWorkout = new Workout({
      userId: req.user.id,
      name,
      duration,
    });

    const savedWorkout = await newWorkout.save();

    // 201 - A new resource (workout) was successfully created
    return res.status(201).json(savedWorkout);
  } catch (error) {
    // 500 - Unexpected server-side failure
    return res
      .status(500)
      .json({ message: "Internal server error.", error: error.message });
  }
};

// ============================================================
// GET /workouts/getMyWorkouts  [Protected]
// - Returns all workouts that belong to the logged-in user
// - userId filter comes from the JWT payload (req.user.id)
// Returns:
//   200 OK                  - array of workouts returned
//   500 Internal Server Error - on unexpected failure
// ============================================================
module.exports.getMyWorkouts = async (req, res) => {
  try {
    // Filter by the authenticated user's ID from the JWT
    const workouts = await Workout.find({ userId: req.user.id });

    // 200 - Successfully retrieved the collection
    return res.status(200).json({ workouts });
  } catch (error) {
    // 500 - Unexpected server-side failure
    return res
      .status(500)
      .json({ message: "Internal server error.", error: error.message });
  }
};

// ============================================================
// PATCH /workouts/updateWorkout/:id  [Protected]
// - Updates name and/or duration of a specific workout
// - Verifies that the workout belongs to the logged-in user
// - Workout ID comes from req.params.id (URL param)
// Returns:
//   200 OK        - workout updated, returns updated document
//   403 Forbidden - workout exists but belongs to another user
//   404 Not Found - no workout with that ID exists
//   500 Internal Server Error - on unexpected failure
// ============================================================
module.exports.updateWorkout = async (req, res) => {
  try {
    const workoutId = req.params.id;
    const { name, duration } = req.body;

    // Find the workout by its ID
    const workout = await Workout.findById(workoutId);
    if (!workout) {
      // 404 - The requested resource does not exist
      return res.status(404).json({ message: "Workout not found." });
    }

    // Authorization check: user can only edit their own workouts
    if (workout.userId.toString() !== req.user.id) {
      // 403 - Authenticated but not authorized to modify this resource
      return res
        .status(403)
        .json({ message: "Forbidden. You can only update your own workouts." });
    }

    // Apply updates (only provided fields are updated)
    if (name) workout.name = name;
    if (duration) workout.duration = duration;

    const updatedWorkout = await workout.save();

    // 200 - Resource updated successfully
    return res.status(200).json({
      message: "Workout updated successfully",
      updatedWorkout,
    });
  } catch (error) {
    // 500 - Unexpected server-side failure
    return res
      .status(500)
      .json({ message: "Internal server error.", error: error.message });
  }
};

// ============================================================
// DELETE /workouts/deleteWorkout/:id  [Protected]
// - Deletes a specific workout by its ID (URL param)
// - Verifies ownership before deleting
// Returns:
//   200 OK        - workout deleted successfully
//   403 Forbidden - workout belongs to another user
//   404 Not Found - no workout with that ID
//   500 Internal Server Error - on unexpected failure
// ============================================================
module.exports.deleteWorkout = async (req, res) => {
  try {
    const workoutId = req.params.id;

    // Find the workout first to verify ownership
    const workout = await Workout.findById(workoutId);
    if (!workout) {
      // 404 - The requested resource does not exist
      return res.status(404).json({ message: "Workout not found." });
    }

    // Authorization check: user can only delete their own workouts
    if (workout.userId.toString() !== req.user.id) {
      // 403 - Authenticated but not authorized to delete this resource
      return res
        .status(403)
        .json({ message: "Forbidden. You can only delete your own workouts." });
    }

    await Workout.findByIdAndDelete(workoutId);

    // 200 - Resource deleted successfully
    return res.status(200).json({ message: "Workout deleted successfully" });
  } catch (error) {
    // 500 - Unexpected server-side failure
    return res
      .status(500)
      .json({ message: "Internal server error.", error: error.message });
  }
};

// ============================================================
// PATCH /workouts/completeWorkoutStatus/:id  [Protected]
// - Sets the status field of a workout to "completed"
// - Workout ID comes from req.params.id (URL param)
// - Verifies ownership before updating
// Returns:
//   200 OK        - status updated to "completed"
//   403 Forbidden - workout belongs to another user
//   404 Not Found - no workout with that ID
//   500 Internal Server Error - on unexpected failure
// ============================================================
module.exports.completeWorkoutStatus = async (req, res) => {
  try {
    const workoutId = req.params.id;

    // Find the workout to verify it exists and check ownership
    const workout = await Workout.findById(workoutId);
    if (!workout) {
      // 404 - The requested resource does not exist
      return res.status(404).json({ message: "Workout not found." });
    }

    // Authorization check: user can only complete their own workouts
    if (workout.userId.toString() !== req.user.id) {
      // 403 - Authenticated but not authorized
      return res.status(403).json({
        message: "Forbidden. You can only update your own workouts.",
      });
    }

    // Set status to "completed"
    workout.status = "completed";
    const updatedWorkout = await workout.save();

    // 200 - Resource status updated successfully
    return res.status(200).json({
      message: "Workout status updated successfully",
      updatedWorkout,
    });
  } catch (error) {
    // 500 - Unexpected server-side failure
    return res
      .status(500)
      .json({ message: "Internal server error.", error: error.message });
  }
};