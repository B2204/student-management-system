import React, { useState, useEffect } from 'react';

const API_BASE = "http://localhost:8000";

function App() {
  const [students, setStudents] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [stats, setStats] = useState({ total: 0, pass: 0, fail: 0, avg: 0 });
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [formData, setFormData] = useState({
    roll_no: "",
    name: "",
    email: "",
    phone: "",
    department_id: "",
    year: "",
    marks: ""
  });

  useEffect(() => {
    fetchData();
    fetchDepts();
    fetchStats();
  }, []);

  const fetchData = async () => {
    const res = await fetch(`${API_BASE}/students/?search=${search}`);
    const data = await res.json();
    setStudents(data);
  };

  const fetchDepts = async () => {
    const res = await fetch(`${API_BASE}/departments/`);
    const data = await res.json();
    setDepartments(data);
  };

  const fetchStats = async () => {
    const res = await fetch(`${API_BASE}/reports/stats`);
    const data = await res.json();
    setStats(data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const method = editingStudent ? 'PUT' : 'POST';
    const url = editingStudent 
      ? `${API_BASE}/students/${editingStudent.roll_no}`
      : `${API_BASE}/students/`;
    
    await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    });
    
    setShowModal(false);
    setEditingStudent(null);
    setFormData({ roll_no: "", name: "", email: "", phone: "", department_id: "", year: "", marks: "" });
    fetchData();
    fetchStats();
  };

  const handleDelete = async (roll_no) => {
    if (confirm("Are you sure?")) {
      await fetch(`${API_BASE}/students/${roll_no}`, { method: 'DELETE' });
      fetchData();
      fetchStats();
    }
  };

  const exportCSV = () => {
    window.open(`${API_BASE}/reports/export/csv`, '_blank');
  };

  return (
    <div className="container">
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' }}>
        <div>
          <h1 style={{ fontSize: '2.5rem', background: 'var(--gradient)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            EduManage Pro
          </h1>
          <p style={{ color: 'var(--text-muted)' }}>Student Information Management System</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button className="btn btn-primary" onClick={() => { setShowModal(true); setEditingStudent(null); }}>
            + Add Student
          </button>
          <button className="btn" style={{ background: '#fff', border: '1px solid var(--border)' }} onClick={exportCSV}>
             Export CSV
          </button>
        </div>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
        <div className="card">
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Total Students</p>
          <h2 style={{ fontSize: '2rem' }}>{stats.total}</h2>
        </div>
        <div className="card">
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Pass Rate</p>
          <h2 style={{ fontSize: '2rem', color: 'var(--success)' }}>{stats.total ? ((stats.pass / stats.total) * 100).toFixed(1) : 0}%</h2>
        </div>
        <div className="card">
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Avg Marks</p>
          <h2 style={{ fontSize: '2rem' }}>{stats.avg}</h2>
        </div>
      </div>

      <div className="card" style={{ padding: '0' }}>
        <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ fontSize: '1.25rem' }}>Student Records</h3>
          <div style={{ position: 'relative', width: '300px' }}>
            <input 
              type="text" 
              placeholder="Search students..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyUp={(e) => e.key === 'Enter' && fetchData()}
            />
          </div>
        </div>
        
        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th>Roll No</th>
                <th>Name</th>
                <th>Department</th>
                <th>Year</th>
                <th>Marks</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.map(s => (
                <tr key={s.roll_no}>
                  <td><strong>#{s.roll_no}</strong></td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{s.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{s.email}</div>
                  </td>
                  <td>{departments.find(d => d.id === s.department_id)?.name || s.department_id}</td>
                  <td>Year {s.year}</td>
                  <td>{s.marks}</td>
                  <td>
                    <span className={`badge ${s.marks >= 40 ? 'badge-success' : 'badge-error'}`}>
                      {s.marks >= 40 ? 'Pass' : 'Fail'}
                    </span>
                  </td>
                  <td>
                    <button className="btn" style={{ padding: '0.4rem', color: 'var(--primary)' }} onClick={() => {
                      setEditingStudent(s);
                      setFormData(s);
                      setShowModal(true);
                    }}>Edit</button>
                    <button className="btn" style={{ padding: '0.4rem', color: 'var(--error)' }} onClick={() => handleDelete(s.roll_no)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="card" style={{ width: '100%', maxWidth: '500px', margin: '1rem' }}>
            <h3>{editingStudent ? 'Edit Student' : 'Add New Student'}</h3>
            <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '1rem', marginTop: '1.5rem' }}>
              <div>
                <label style={{ fontSize: '0.875rem', fontWeight:600 }}>Roll Number</label>
                <input type="number" required disabled={!!editingStudent} value={formData.roll_no} onChange={e => setFormData({...formData, roll_no: e.target.value})} />
              </div>
              <div>
                <label style={{ fontSize: '0.875rem', fontWeight:600 }}>Full Name</label>
                <input type="text" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={{ fontSize: '0.875rem', fontWeight:600 }}>Email</label>
                  <input type="email" required value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
                </div>
                <div>
                  <label style={{ fontSize: '0.875rem', fontWeight:600 }}>Phone</label>
                  <input type="text" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={{ fontSize: '0.875rem', fontWeight:600 }}>Department</label>
                  <select required value={formData.department_id} onChange={e => setFormData({...formData, department_id: e.target.value})}>
                    <option value="">Select Dept</option>
                    {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '0.875rem', fontWeight:600 }}>Year</label>
                  <input type="number" required value={formData.year} onChange={e => setFormData({...formData, year: e.target.value})} />
                </div>
              </div>
              <div>
                <label style={{ fontSize: '0.875rem', fontWeight:600 }}>Marks</label>
                <input type="number" step="0.1" required value={formData.marks} onChange={e => setFormData({...formData, marks: e.target.value})} />
              </div>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Save Changes</button>
                <button type="button" className="btn" style={{ flex: 1 }} onClick={() => setShowModal(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
