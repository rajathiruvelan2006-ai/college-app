const xlsx = require('xlsx');
const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '../../data');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

// ASYNC LOCK: The secret weapon against file corruption
let writeLock = Promise.resolve();

const schemas = {
    'students.xlsx': ['student_id', 'name', 'dept', 'year'],
    'courses.xlsx': ['course_id', 'course_name'],
    'enrollment.xlsx': ['student_id', 'course_id'],
    'attendance.xlsx': ['student_id', 'course_id', 'date', 'status'],
    'marks.xlsx': ['student_id', 'course_id', 'marks']
};

Object.keys(schemas).forEach(file => {
    const filePath = path.join(DATA_DIR, file);
    if (!fs.existsSync(filePath)) {
        const wb = xlsx.utils.book_new();
        const ws = xlsx.utils.aoa_to_sheet([schemas[file]]);
        xlsx.utils.book_append_sheet(wb, ws, "Sheet1");
        xlsx.writeFile(wb, filePath);
    }
});

const readExcel = (filename) => {
    const filePath = path.join(DATA_DIR, filename);
    const wb = xlsx.readFile(filePath);
    return xlsx.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]);
};

const writeExcel = (filename, data) => {
    writeLock = writeLock.then(() => {
        return new Promise((resolve, reject) => {
            try {
                const filePath = path.join(DATA_DIR, filename);
                const wb = xlsx.utils.book_new();
                const ws = xlsx.utils.json_to_sheet(data, { header: schemas[filename] });
                xlsx.utils.book_append_sheet(wb, ws, "Sheet1");
                xlsx.writeFile(wb, filePath);
                resolve();
            } catch (err) {
                reject(err);
            }
        });
    }).catch(err => console.error(`Write Error in ${filename}:`, err));
    return writeLock;
};

module.exports = { readExcel, writeExcel };