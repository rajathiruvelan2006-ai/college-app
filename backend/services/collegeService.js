const { getDb } = require('../db');

class CollegeService {
    
    // ==========================================
    // 1. STUDENTS & COURSES
    // ==========================================
    async getStudents() { 
        const db = await getDb();
        return db.Student.find({});
    }
    
    async getCourses() { 
        const db = await getDb();
        return db.Course.find({});
    }

    async addStudent(data) {
        const { student_id, name, dept, year } = data;
        if (!student_id || !name || !dept || !year) throw new Error("Missing required student fields");
        
        const db = await getDb();
        const existing = await db.Student.findOne({ student_id });
        if (existing) throw new Error("Duplicate Student ID");

        await db.Student.create({ student_id, name, dept, year });
        return { message: "Student added successfully" };
    }

    async deleteStudent(student_id) {
        if (!student_id) throw new Error("Student ID is required");
        
        const db = await getDb();
        const result = await db.Student.deleteOne({ student_id });
        
        if (result.deletedCount === 0) {
            throw new Error("Student not found");
        }
        
        return { message: "Student deleted successfully" };
    }

    async addCourse(data) {
        const { course_id, course_name } = data;
        if (!course_id || !course_name) throw new Error("Missing course fields");
        
        const db = await getDb();
        const existing = await db.Course.findOne({ course_id });
        if (existing) throw new Error("Duplicate Course ID");

        await db.Course.create({ course_id, course_name });
        return { message: "Course added successfully" };
    }

    // ==========================================
    // 2. ENROLLMENT
    // ==========================================
    async enrollStudent(data) {
        const { student_id, course_id } = data;
        if (!student_id || !course_id) throw new Error("Missing enrollment fields");

        const db = await getDb();
        const student = await db.Student.findOne({ student_id });
        if (!student) throw new Error("Invalid Student ID");

        const course = await db.Course.findOne({ course_id });
        if (!course) throw new Error("Invalid Course ID");

        const existing = await db.Enrollment.findOne({ student_id, course_id });
        if (existing) throw new Error("Student already enrolled in this course");

        await db.Enrollment.create({ student_id, course_id });
        return { message: "Enrollment successful" };
    }

    // ==========================================
    // 3. ATTENDANCE (Upsert Logic)
    // ==========================================
    async markAttendance(data) {
        const { student_id, course_id, date, status } = data; // status: 'Present' | 'Absent'
        if (!student_id || !course_id || !date || !status) throw new Error("Missing attendance fields");

        const db = await getDb();
        const enrolled = await db.Enrollment.findOne({ student_id, course_id });
        if (!enrolled) throw new Error("Cannot mark attendance: Student not enrolled in this course");

        await db.Attendance.updateOne(
            { student_id, course_id, date },
            { status },
            { upsert: true }
        );

        return { message: "Attendance recorded" };
    }

    // ==========================================
    // 4. MARKS & RESULTS (Upsert Logic + Calculation)
    // ==========================================
    async addMarks(data) {
        let { student_id, course_id, marks } = data;
        if (!student_id || !course_id || marks === undefined) throw new Error("Missing marks fields");

        const db = await getDb();
        const enrolled = await db.Enrollment.findOne({ student_id, course_id });
        if (!enrolled) throw new Error("Cannot add marks: Student not enrolled in this course");

        await db.Marks.updateOne(
            { student_id, course_id },
            { marks },
            { upsert: true }
        );

        return { message: "Marks recorded" };
    }

    // Dynamic Result Calculation
    async getStudentResult(student_id) {
        const db = await getDb();
        const student = await db.Student.findOne({ student_id });
        if (!student) throw new Error("Student not found");

        const enrollments = await db.Enrollment.aggregate([
            { $match: { student_id } },
            {
                $lookup: {
                    from: 'courses',
                    localField: 'course_id',
                    foreignField: 'course_id',
                    as: 'courseInfo'
                }
            },
            {
                $lookup: {
                    from: 'marks',
                    let: { sid: '$student_id', cid: '$course_id' },
                    pipeline: [
                        { $match: { $expr: { $and: [{ $eq: ['$student_id', '$$sid'] }, { $eq: ['$course_id', '$$cid'] }] } } }
                    ],
                    as: 'marksInfo'
                }
            }
        ]);

        let totalMarks = 0;
        const reportCard = enrollments.map(enrol => {
            const marksObtained = enrol.marksInfo?.[0]?.marks || 0;
            totalMarks += marksObtained;
            const courseName = enrol.courseInfo?.[0]?.course_name || 'Unknown';

            return {
                course_id: enrol.course_id,
                course_name: courseName,
                marks: enrol.marksInfo?.[0]?.marks !== undefined ? marksObtained : "Not Graded"
            };
        });

        const average = enrollments.length > 0 ? (totalMarks / enrollments.length).toFixed(2) : 0;

        return {
            student_info: student,
            report_card: reportCard,
            metrics: { 
                total_courses: enrollments.length, 
                total_marks: totalMarks, 
                average_score: average 
            }
        };
    }
}

module.exports = new CollegeService();