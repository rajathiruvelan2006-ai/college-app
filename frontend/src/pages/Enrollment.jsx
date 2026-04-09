import React, { useState } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const Enrollment = () => {
  const [message, setMessage] = useState('');
  const [enrollForm, setEnrollForm] = useState({ student_id: '', course_id: '' });
  const [attendanceForm, setAttendanceForm] = useState({ student_id: '', course_id: '', date: '', status: 'Present' });

  const notify = (msg, isError) => {
    setMessage({ text: msg, isError });
    setTimeout(() => setMessage(''), 3000);
  };

  const handleEnroll = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${API_URL}/enrollment`, enrollForm);
      notify(res.data.message, false);
      setEnrollForm({ student_id: '', course_id: '' });
    } catch (err) { notify(err.response?.data?.error || 'System Error', true); }
  };

  const handleAttendance = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${API_URL}/attendance`, attendanceForm);
      notify(res.data.message, false);
      setAttendanceForm({ ...attendanceForm, date: '', status: 'Present' });
    } catch (err) { notify(err.response?.data?.error || 'System Error', true); }
  };

  return (
    <div className="page-container">
      {message && <div className={`toast ${message.isError ? 'error' : 'success'}`}>{message.text}</div>}

      <header className="page-header">
        <h1>Enrollment & Attendance</h1>
        <p>Enroll students into courses and manage daily attendance.</p>
      </header>

      <div className="grid-2col">
        <section className="card card-accent-blue">
          <h2>Enroll in Course</h2>
          <form onSubmit={handleEnroll} className="stacked-form">
            <div className="form-group">
              <label>Student ID</label>
              <input value={enrollForm.student_id} onChange={e => setEnrollForm({...enrollForm, student_id: e.target.value})} required />
            </div>
            <div className="form-group">
              <label>Course ID</label>
              <input value={enrollForm.course_id} onChange={e => setEnrollForm({...enrollForm, course_id: e.target.value})} required />
            </div>
            <button type="submit" className="btn-secondary">Confirm Enrollment</button>
          </form>
        </section>

        <section className="card card-accent-green">
          <h2>Mark Daily Attendance</h2>
          <form onSubmit={handleAttendance} className="stacked-form">
            <div className="form-grid">
              <div className="form-group">
                <label>Student ID</label>
                <input value={attendanceForm.student_id} onChange={e => setAttendanceForm({...attendanceForm, student_id: e.target.value})} required />
              </div>
              <div className="form-group">
                <label>Course ID</label>
                <input value={attendanceForm.course_id} onChange={e => setAttendanceForm({...attendanceForm, course_id: e.target.value})} required />
              </div>
            </div>
            <div className="form-group">
              <label>Date</label>
              <input type="date" value={attendanceForm.date} onChange={e => setAttendanceForm({...attendanceForm, date: e.target.value})} required />
            </div>
            <div className="form-group">
              <label>Status</label>
              <select value={attendanceForm.status} onChange={e => setAttendanceForm({...attendanceForm, status: e.target.value})}>
                <option value="Present">Present</option>
                <option value="Absent">Absent</option>
              </select>
            </div>
            <button type="submit" className="btn-primary">Save Attendance</button>
          </form>
        </section>
      </div>
    </div>
  );
};

export default Enrollment;
