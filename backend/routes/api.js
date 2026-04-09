const express = require('express');
const router = express.Router();
const service = require('../services/collegeService');

// Wrapper to catch async errors and pass them to Express error handler
const asyncHandler = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// --- GET Routes ---
router.get('/students', asyncHandler(async (req, res) => res.json(await service.getStudents())));
router.get('/courses', asyncHandler(async (req, res) => res.json(await service.getCourses())));
router.get('/results/:student_id', asyncHandler(async (req, res) => res.json(await service.getStudentResult(req.params.student_id))));

// --- POST Routes ---
router.post('/students', asyncHandler(async (req, res) => res.json(await service.addStudent(req.body))));
router.post('/courses', asyncHandler(async (req, res) => res.json(await service.addCourse(req.body))));
router.post('/enrollment', asyncHandler(async (req, res) => res.json(await service.enrollStudent(req.body))));
router.post('/attendance', asyncHandler(async (req, res) => res.json(await service.markAttendance(req.body))));
router.post('/marks', asyncHandler(async (req, res) => res.json(await service.addMarks(req.body))));

// --- DELETE Routes ---
router.delete('/students/:student_id', asyncHandler(async (req, res) => res.json(await service.deleteStudent(req.params.student_id))));

// --- Error Handling Middleware ---
router.use((err, req, res, next) => {
    // Return a 400 Bad Request for our custom validation errors
    res.status(400).json({ error: err.message });
});

module.exports = router;