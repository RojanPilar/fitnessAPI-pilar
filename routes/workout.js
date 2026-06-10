// routes/workout.js - Workout Router
// All routes are protected — a valid JWT is required for every endpoint

const express = require("express");
const router = express.Router();
const workoutController = require("../controllers/workout");
const { verify } = require("../auth");

// POST /workouts/addWorkout - Protected: create a new workout for the logged-in user
router.post("/addWorkout", verify, workoutController.addWorkout);

// GET /workouts/getMyWorkouts - Protected: fetch all workouts owned by the logged-in user
router.get("/getMyWorkouts", verify, workoutController.getMyWorkouts);

// PATCH /workouts/updateWorkout/:id - Protected: update name/duration of a specific workout
router.patch("/updateWorkout/:id", verify, workoutController.updateWorkout);

// DELETE /workouts/deleteWorkout/:id - Protected: remove a specific workout
router.delete("/deleteWorkout/:id", verify, workoutController.deleteWorkout);

// PATCH /workouts/completeWorkoutStatus/:id - Protected: mark a workout as "completed"
router.patch(
  "/completeWorkoutStatus/:id",
  verify,
  workoutController.completeWorkoutStatus
);

module.exports = router;