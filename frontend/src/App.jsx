import { useEffect, useState } from 'react'
import { Navigate, NavLink, Route, Routes, useNavigate } from 'react-router-dom'
import './App.css'
import RecordManager from './components/RecordManager.jsx'
import CreateForm from './components/CreateForm.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import { api } from './services/api.js'
import ResumeUpload from './components/ResumeUpload.jsx'

const departmentFields = [
  { name: 'departmentId', label: 'Department ID', type: 'text', required: true },
  { name: 'departmentName', label: 'Department Name', type: 'text', required: true },
  { name: 'departmentCode', label: 'Department Code', type: 'text', required: true },
  { name: 'hod', label: 'Head of Department', type: 'text' },
  { name: 'staffCount', label: 'Staff Count', type: 'number', min: 0 },
  { name: 'studentCount', label: 'Student Count', type: 'number', min: 0 },
  { name: 'courses', label: 'Courses', type: 'textarea', placeholder: 'Enter courses separated by commas' },
  { name: 'email', label: 'Department Email', type: 'email' },
  { name: 'phone', label: 'Phone', type: 'tel' },
  { name: 'hidden', label: 'Hidden', type: 'checkbox' },
]

const parentFields = [
  { name: 'fatherName', label: "Father's Name", type: 'text', required: true },
  { name: 'motherName', label: "Mother's Name", type: 'text', required: true },
  { name: 'email', label: 'Email', type: 'email', required: true },
  { name: 'phone', label: 'Phone', type: 'tel', required: true },
  { name: 'occupation', label: 'Occupation', type: 'text' },
  { name: 'address', label: 'Address', type: 'textarea', required: true },
  { name: 'studentRollno', label: 'Student Roll Number', type: 'text', required: true },
  { name: 'hidden', label: 'Hidden', type: 'checkbox' },
]

const staffFields = [
  { name: 'staffId', label: 'Staff ID', type: 'text', required: true },
  { name: 'name', label: 'Full Name', type: 'text', required: true },
  { name: 'email', label: 'Email', type: 'email', required: true },
  { name: 'phone', label: 'Phone', type: 'tel', required: true },
  { name: 'designation', label: 'Designation', type: 'text', required: true },
  { name: 'department', label: 'Department', type: 'text', required: true },
  { name: 'qualification', label: 'Qualification', type: 'text' },
  { name: 'salary', label: 'Salary', type: 'number', min: 0, required: true },
  { name: 'joiningDate', label: 'Joining Date', type: 'date' },
  { name: 'address', label: 'Address', type: 'textarea' },
  { name: 'hidden', label: 'Hidden', type: 'checkbox' },
]

const studentFields = [
  { name: 'name', label: 'Full Name', type: 'text', required: true },
  { name: 'rollno', label: 'Roll Number', type: 'text', required: true },
  { name: 'email', label: 'Email', type: 'email', required: true },
  { name: 'phone', label: 'Phone', type: 'tel', required: true },
  { name: 'department', label: 'Department', type: 'text', required: true },
  { name: 'year', label: 'Year', type: 'number', min: 1, required: true },
  { name: 'semester', label: 'Semester', type: 'number', min: 1, max: 12, required: true },
  { name: 'address', label: 'Address', type: 'textarea' },
  { name: 'dob', label: 'Date of Birth', type: 'date' },
  { name: 'gender', label: 'Gender', type: 'select', options: ['Female', 'Male', 'Other', 'Prefer not to say'] },
  { name: 'hidden', label: 'Hidden', type: 'checkbox' },
]

function ProtectedRoute({ user, loading, children }) {
  if (loading) return <main className="main-content"><div className="loading-state">Checking login...</div></main>
  if (!user) return <Navigate to="/login" replace />
  return children
}

function App() {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/auth/me')
      .then((data) => setUser(data.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false))
  }, [])

  const handleLogout = async () => {
    try {
      await api.post('/auth/logout')
    } finally {
      setUser(null)
      navigate('/login')
    }
  }

  const navigation = [
    ['/students', 'Students'],
    ['/staff', 'Staff'],
    ['/department', 'Departments'],
    ['/parents', 'Parents'],
  ]

  return (
    <Routes>
      <Route path="/login" element={!user && !loading ? <Login onLogin={setUser} /> : loading ? <main className="loading-state">Checking login...</main> : <Navigate to="/students" replace />} />
      <Route path="/register" element={!user && !loading ? <Register onLogin={setUser} /> : loading ? <main className="loading-state">Checking login...</main> : <Navigate to="/students" replace />} />

      <Route path="/*" element={
        <ProtectedRoute user={user} loading={loading}>
          <div className="app-shell">
            <header className="topbar">
              <div>
                <span className="brand-mark">SB</span>
                <span className="brand-name">She Builds Records</span>
              </div>
              <div className="topbar-user">
                <span>{user?.name}</span>
                <button type="button" className="secondary-button" onClick={handleLogout}>Logout</button>
              </div>
            </header>

            <nav className="sidebar" aria-label="Record sections">
              {navigation.map(([path, label]) => (
                <NavLink key={path} to={path} className={({ isActive }) => isActive ? 'nav-button active' : 'nav-button'}>
                  {label}
                </NavLink>
              ))}
            </nav>

            <main className="main-content">
              <Routes>
                <Route path="/students" element={<RecordManager title="Student Records" subtitle="Create, view, update and delete student information" endpoint="/student" fields={studentFields} displayFields={['name', 'rollno', 'department', 'year', 'semester', 'email']} resumeColumn resumeRenderer={(record) => <ResumeUpload student={record} user={user} />} />} />
                <Route path="/staff" element={<RecordManager title="Staff Records" subtitle="Manage staff profiles and department assignments" endpoint="/staff" fields={staffFields} displayFields={['name', 'staffId', 'designation', 'department', 'email', 'salary']} />} />
                <Route path="/department" element={<CreateForm title="Add Department" subtitle="Create a new department record" endpoint="/department" fields={departmentFields} successMessage="Department created successfully." />} />
                <Route path="/parents" element={<CreateForm title="Add Parent" subtitle="Store parent or guardian information" endpoint="/parent" fields={parentFields} successMessage="Parent information created successfully." />} />
                <Route path="*" element={<Navigate to="/students" replace />} />
              </Routes>
            </main>
          </div>
        </ProtectedRoute>
      } />
    </Routes>
  )
}

export default App
