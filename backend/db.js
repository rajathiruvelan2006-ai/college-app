const mongoose = require('mongoose');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/college-management';

let dbInstance = null;

async function getDb() {
  if (dbInstance) return dbInstance;

  try {
    console.log('📦 Connecting to MongoDB URI:', MONGODB_URI);
    await mongoose.connect(MONGODB_URI);
    console.log('📦 Connected to MongoDB');

    // Define schemas
    const studentSchema = new mongoose.Schema({
      student_id: { type: String, required: true, unique: true },
      name: { type: String, required: true },
      dept: { type: String, required: true },
      year: { type: Number, required: true },
    });

    const courseSchema = new mongoose.Schema({
      course_id: { type: String, required: true, unique: true },
      course_name: { type: String, required: true },
    });

    const enrollmentSchema = new mongoose.Schema({
      student_id: { type: String, required: true },
      course_id: { type: String, required: true },
    });
    enrollmentSchema.index({ student_id: 1, course_id: 1 }, { unique: true });

    const attendanceSchema = new mongoose.Schema({
      student_id: { type: String, required: true },
      course_id: { type: String, required: true },
      date: { type: String, required: true },
      status: { type: String, required: true },
    });
    attendanceSchema.index({ student_id: 1, course_id: 1, date: 1 }, { unique: true });

    const marksSchema = new mongoose.Schema({
      student_id: { type: String, required: true },
      course_id: { type: String, required: true },
      marks: { type: Number, required: true },
    });
    marksSchema.index({ student_id: 1, course_id: 1 }, { unique: true });

    // Create models
    dbInstance = {
      Student: mongoose.model('Student', studentSchema),
      Course: mongoose.model('Course', courseSchema),
      Enrollment: mongoose.model('Enrollment', enrollmentSchema),
      Attendance: mongoose.model('Attendance', attendanceSchema),
      Marks: mongoose.model('Marks', marksSchema),
    };

    return dbInstance;
  } catch (error) {
    console.error('MongoDB connection error:', error);
    throw error;
  }
}

module.exports = { getDb };
