import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const API_URL = 'http://localhost:5000/api';
const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#f43f5e', '#10b981'];

const Dashboard = () => {
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [studentRes, courseRes] = await Promise.all([
          axios.get(`${API_URL}/students`),
          axios.get(`${API_URL}/courses`)
        ]);
        setStudents(studentRes.data);
        setCourses(courseRes.data);
      } catch (err) {
        console.error("Dashboard fetch error", err);
      }
    };
    fetchData();
  }, []);

  // Compute dept distribution
  const deptCount = students.reduce((acc, curr) => {
    acc[curr.dept] = (acc[curr.dept] || 0) + 1;
    return acc;
  }, {});
  const deptData = Object.keys(deptCount).map(key => ({ name: key, value: deptCount[key] }));

  // Compute year distribution
  const yearCount = students.reduce((acc, curr) => {
    acc[curr.year] = (acc[curr.year] || 0) + 1;
    return acc;
  }, {});
  const yearData = Object.keys(yearCount).map(key => ({ name: `Year ${key}`, count: yearCount[key] }));

  return (
    <div className="page-container dashboard-page">
      <header className="page-header">
        <h1>Dashboard Overview</h1>
        <p>Welcome back to EduManage. Here's a quick look at your college statistics.</p>
      </header>

      <div className="stats-grid">
        <div className="stat-card">
          <h2>Total Students</h2>
          <div className="stat-value">{students.length}</div>
        </div>
        <div className="stat-card">
          <h2>Total Courses</h2>
          <div className="stat-value">{courses.length}</div>
        </div>
        <div className="stat-card">
          <h2>Active Departments</h2>
          <div className="stat-value">{Object.keys(deptCount).length}</div>
        </div>
      </div>

      <div className="charts-grid">
        <div className="chart-card">
          <h3>Students by Department</h3>
          <div className="chart-wrapper">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={deptData} innerRadius={60} outerRadius={100} paddingAngle={5} dataKey="value">
                  {deptData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="chart-card">
          <h3>Students by Year</h3>
          <div className="chart-wrapper">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={yearData}>
                <XAxis dataKey="name" stroke="#cbd5e1" />
                <YAxis stroke="#cbd5e1" />
                <Tooltip wrapperStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px' }} />
                <Bar dataKey="count" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
