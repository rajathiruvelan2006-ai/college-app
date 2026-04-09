import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Search } from 'lucide-react';

const API_URL = 'http://localhost:5000/api';

const Students = () => {
  const [students, setStudents] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [form, setForm] = useState({ student_id: '', name: '', dept: '', year: '' });
  const [message, setMessage] = useState('');

  const fetchData = async () => {
    try {
      const res = await axios.get(`${API_URL}/students`);
      setStudents(res.data);
    } catch (err) { console.error(err); }
  };

  useEffect(() => { fetchData(); }, []);

  const notify = (msg, isError) => {
    setMessage({ text: msg, isError });
    setTimeout(() => setMessage(''), 3000);
  };

  const handleAddStudent = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${API_URL}/students`, form);
      notify(res.data.message, false);
      setForm({ student_id: '', name: '', dept: '', year: '' });
      fetchData();
    } catch (err) {
      notify(err.response?.data?.error || 'System Error', true);
    }
  };

  const filteredStudents = students.filter(s => 
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    s.student_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.dept.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="page-container">
      {message && <div className={`toast ${message.isError ? 'error' : 'success'}`}>{message.text}</div>}
      
      <header className="page-header flex-header">
        <div>
          <h1>Students Management</h1>
          <p>Register new students and view the directory.</p>
        </div>
        <div className="search-bar">
          <Search size={18} />
          <input 
            type="text" 
            placeholder="Search students..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </header>

      <div className="grid-2col">
        <section className="card">
          <h2>Register New Student</h2>
          <form onSubmit={handleAddStudent} className="stacked-form">
            <div className="form-group">
              <label>Student ID</label>
              <input value={form.student_id} onChange={e => setForm({...form, student_id: e.target.value})} required />
            </div>
            <div className="form-group">
              <label>Full Name</label>
              <input value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
            </div>
            <div className="form-group">
              <label>Department</label>
              <input value={form.dept} onChange={e => setForm({...form, dept: e.target.value})} placeholder="e.g., CS" required />
            </div>
            <div className="form-group">
              <label>Year</label>
              <input type="number" min="1" max="5" value={form.year} onChange={e => setForm({...form, year: e.target.value})} required />
            </div>
            <button type="submit" className="btn-primary">Register Student</button>
          </form>
        </section>

        <section className="card table-card table-section-full">
          <h2>Student Directory</h2>
          <div className="table-responsive">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Dept</th>
                  <th>Year</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.length > 0 ? filteredStudents.map((s, i) => (
                  <tr key={i}>
                    <td>{s.student_id}</td>
                    <td>{s.name}</td>
                    <td><span className="badge badge-primary">{s.dept}</span></td>
                    <td>{s.year}</td>
                  </tr>
                )) : (
                  <tr><td colSpan="4" className="text-center">No students found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Students;
