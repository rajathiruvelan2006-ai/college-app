import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const Courses = () => {
  const [courses, setCourses] = useState([]);
  const [form, setForm] = useState({ course_id: '', course_name: '' });
  const [message, setMessage] = useState('');

  const fetchData = async () => {
    try {
      const res = await axios.get(`${API_URL}/courses`);
      setCourses(res.data);
    } catch (err) { console.error(err); }
  };

  useEffect(() => { fetchData(); }, []);

  const notify = (msg, isError) => {
    setMessage({ text: msg, isError });
    setTimeout(() => setMessage(''), 3000);
  };

  const handleAddCourse = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${API_URL}/courses`, form);
      notify(res.data.message, false);
      setForm({ course_id: '', course_name: '' });
      fetchData();
    } catch (err) {
      notify(err.response?.data?.error || 'System Error', true);
    }
  };

  return (
    <div className="page-container">
      {message && <div className={`toast ${message.isError ? 'error' : 'success'}`}>{message.text}</div>}
      
      <header className="page-header">
        <h1>Course Catalogue</h1>
        <p>Manage college courses and offerings.</p>
      </header>

      <div className="grid-2col">
        <section className="card">
          <h2>Create New Course</h2>
          <form onSubmit={handleAddCourse} className="stacked-form">
            <div className="form-group">
              <label>Course ID</label>
              <input value={form.course_id} onChange={e => setForm({...form, course_id: e.target.value})} placeholder="e.g., CS101" required />
            </div>
            <div className="form-group">
              <label>Course Name</label>
              <input value={form.course_name} onChange={e => setForm({...form, course_name: e.target.value})} required />
            </div>
            <button type="submit" className="btn-primary">Add Course</button>
          </form>
        </section>

        <section className="card table-card">
          <h2>Available Courses</h2>
          <div className="table-responsive">
            <table>
              <thead>
                <tr>
                  <th>Course ID</th>
                  <th>Course Name</th>
                </tr>
              </thead>
              <tbody>
                {courses.length > 0 ? courses.map((c, i) => (
                  <tr key={i}>
                    <td><span className="badge badge-secondary">{c.course_id}</span></td>
                    <td>{c.course_name}</td>
                  </tr>
                )) : (
                  <tr><td colSpan="2" className="text-center">No courses found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Courses;
