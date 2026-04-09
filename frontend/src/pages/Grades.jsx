import React, { useState } from 'react';
import axios from 'axios';
import { Search, FileText } from 'lucide-react';

const API_URL = 'http://localhost:5000/api';

const Grades = () => {
  const [message, setMessage] = useState('');
  const [marksForm, setMarksForm] = useState({ student_id: '', course_id: '', marks: '' });
  const [searchId, setSearchId] = useState('');
  const [reportCard, setReportCard] = useState(null);

  const notify = (msg, isError) => {
    setMessage({ text: msg, isError });
    setTimeout(() => setMessage(''), 3000);
  };

  const handleMarks = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...marksForm, marks: Number(marksForm.marks) };
      const res = await axios.post(`${API_URL}/marks`, payload);
      notify(res.data.message, false);
      setMarksForm({ ...marksForm, marks: '' });
    } catch (err) { notify(err.response?.data?.error || 'System Error', true); }
  };

  const handleViewResult = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.get(`${API_URL}/results/${searchId}`);
      setReportCard(res.data);
    } catch (err) {
      setReportCard(null);
      notify(err.response?.data?.error || 'Result not found', true);
    }
  };

  const getGrade = (marks) => {
    if (marks === "Not Graded") return "N/A";
    if (marks >= 90) return { letter: "A+", class: "grade-a" };
    if (marks >= 80) return { letter: "A", class: "grade-a" };
    if (marks >= 70) return { letter: "B", class: "grade-b" };
    if (marks >= 60) return { letter: "C", class: "grade-c" };
    if (marks >= 50) return { letter: "D", class: "grade-d" };
    return { letter: "F", class: "grade-f" };
  };

  return (
    <div className="page-container">
      {message && <div className={`toast ${message.isError ? 'error' : 'success'}`}>{message.text}</div>}

      <header className="page-header">
        <h1>Grades & Results</h1>
        <p>Assign grades and generate student report cards.</p>
      </header>

      <div className="grid-2col">
        <section className="card card-accent-purple">
          <h2>Submit Course Marks</h2>
          <form onSubmit={handleMarks} className="stacked-form">
            <div className="form-group">
              <label>Student ID</label>
              <input value={marksForm.student_id} onChange={e => setMarksForm({...marksForm, student_id: e.target.value})} required />
            </div>
            <div className="form-group">
              <label>Course ID</label>
              <input value={marksForm.course_id} onChange={e => setMarksForm({...marksForm, course_id: e.target.value})} required />
            </div>
            <div className="form-group">
              <label>Marks (0-100)</label>
              <input type="number" min="0" max="100" value={marksForm.marks} onChange={e => setMarksForm({...marksForm, marks: e.target.value})} required />
            </div>
            <button type="submit" className="btn-primary">Submit Grades</button>
          </form>
        </section>

        <section className="card report-section">
          <h2>Generate Report Card</h2>
          <form onSubmit={handleViewResult} className="flex-form">
            <div className="input-with-icon">
              <Search size={18} />
              <input placeholder="Enter Student ID" value={searchId} onChange={e => setSearchId(e.target.value)} required />
            </div>
            <button type="submit" className="btn-secondary">View Report</button>
          </form>

          {reportCard && (
            <div className="report-card-visual">
              <div className="rc-header">
                <FileText size={32} />
                <div>
                  <h3>{reportCard.student_info.name}</h3>
                  <p>Student ID: {reportCard.student_info.student_id} | Year: {reportCard.student_info.year}</p>
                  <p>Department: {reportCard.student_info.dept}</p>
                </div>
              </div>
              
              <div className="rc-table-container">
                <table className="rc-table">
                  <thead>
                    <tr>
                      <th>Course</th>
                      <th>Marks</th>
                      <th>Grade</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reportCard.report_card.map((item, idx) => {
                      const grade = getGrade(item.marks);
                      return (
                        <tr key={idx}>
                          <td>{item.course_name} <span className="small-text">({item.course_id})</span></td>
                          <td>{item.marks}</td>
                          <td>
                            <span className={`grade-badge ${grade.class || ''}`}>
                              {grade.letter || grade}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="rc-footer">
                <div className="rc-metric">
                  <span className="metric-label">Total Courses</span>
                  <span className="metric-val">{reportCard.metrics.total_courses}</span>
                </div>
                <div className="rc-metric highlight-metric">
                  <span className="metric-label">Average Score</span>
                  <span className="metric-val">{reportCard.metrics.average_score}%</span>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default Grades;
