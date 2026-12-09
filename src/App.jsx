
import { useEffect, useMemo, useState } from 'react'
import './App.css'

function App() {
  const [students, setStudents] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('edumanage-students')) || []
    } catch {
      return []
    }
  })

  const [isLoggedIn, setIsLoggedIn] = useState(
    () => localStorage.getItem('edumanage-login') === 'true'
  )

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [course, setCourse] = useState('')
  const [search, setSearch] = useState('')
  const [editId, setEditId] = useState(null)
  const [activePage, setActivePage] = useState('Dashboard')

  useEffect(() => {
    localStorage.setItem('edumanage-students', JSON.stringify(students))
  }, [students])

  function handleLogin(e) {
    e.preventDefault()

    if (username === 'admin' && password === 'admin123') {
      setIsLoggedIn(true)
      localStorage.setItem('edumanage-login', 'true')
    } else {
      alert('Invalid username or password!')
    }
  }

  function handleLogout() {
    setIsLoggedIn(false)
    localStorage.removeItem('edumanage-login')
    setUsername('')
    setPassword('')
    setActivePage('Dashboard')
    resetForm()
  }

  function resetForm() {
    setName('')
    setEmail('')
    setCourse('')
    setEditId(null)
  }

  function addStudent(e) {
    e.preventDefault()

    if (!name.trim() || !email.trim() || !course.trim()) {
      alert('Please fill all fields')
      return
    }

    if (editId !== null) {
      setStudents(current =>
        current.map(student =>
          student.id === editId
            ? {
                ...student,
                name: name.trim(),
                email: email.trim(),
                course: course.trim()
              }
            : student
        )
      )
    } else {
      setStudents(current => [
        ...current,
        {
          id: Date.now(),
          name: name.trim(),
          email: email.trim(),
          course: course.trim()
        }
      ])
    }

    resetForm()
    setActivePage('Students')
  }

  function editStudent(student) {
    setName(student.name)
    setEmail(student.email)
    setCourse(student.course)
    setEditId(student.id)
    setActivePage('Registration')
  }

  function deleteStudent(id) {
    if (window.confirm('Are you sure you want to delete this student?')) {
      setStudents(current => current.filter(student => student.id !== id))
    }
  }

  const filteredStudents = useMemo(
    () =>
      students.filter(student =>
        student.name.toLowerCase().includes(search.toLowerCase()) ||
        student.email.toLowerCase().includes(search.toLowerCase()) ||
        student.course.toLowerCase().includes(search.toLowerCase())
      ),
    [students, search]
  )

  const courseStats = useMemo(() => {
    const counts = {}

    students.forEach(student => {
      counts[student.course] = (counts[student.course] || 0) + 1
    })

    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
  }, [students])

  const totalCourses = new Set(
    students.map(student => student.course.toLowerCase())
  ).size

  const maxCourseCount = Math.max(
    ...courseStats.map(item => item[1]),
    1
  )

  const menuItems = [
    { name: 'Dashboard', icon: '▦' },
    { name: 'Students', icon: '♙' },
    { name: 'Registration', icon: '＋' }
  ]

  // LOGIN PAGE
  if (!isLoggedIn) {
    return (
      <div className="login-page">
        <div className="login-card">
          <div className="login-logo">E</div>
          <span className="eyebrow">SMART CAMPUS PORTAL</span>
          <h1>Welcome Back!</h1>
          <p>Sign in to continue to EduManage.</p>

          <form onSubmit={handleLogin}>
            <label>USERNAME</label>
            <input
              type="text"
              placeholder="Enter username"
              value={username}
              onChange={e => setUsername(e.target.value)}
              required
            />

            <label>PASSWORD</label>
            <input
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
            />

            <button type="submit">Login to Dashboard →</button>
          </form>

          <div className="login-help">
            <strong>Demo Login Details</strong>
            <p>Username: admin</p>
            <p>Password: admin123</p>
          </div>

          <small>© 2026 EduManage · Smart Campus</small>
        </div>
      </div>
    )
  }

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-logo">E</div>
          <div>
            <h2>EduManage</h2>
            <span>SMART CAMPUS</span>
          </div>
        </div>

        <div className="menu-label">WORKSPACE</div>

        <nav className="navigation">
          {menuItems.map(item => (
            <button
              key={item.name}
              className={`menu-item ${activePage === item.name ? 'active' : ''}`}
              onClick={() => setActivePage(item.name)}
            >
              <span className="menu-icon">{item.icon}</span>
              {item.name}
              {activePage === item.name && (
                <span className="active-dot">●</span>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-decoration">
          <div className="decoration-orbit">✦</div>
          <span className="mini-label">YOUR CAMPUS</span>
          <h3>Dream big.<br />Learn bigger.</h3>
          <p>Every student has a story. Make it count.</p>
        </div>

        <div className="sidebar-bottom">
          <div className="admin-avatar">A</div>
          <div>
            <strong>Administrator</strong>
            <small>Management Portal</small>
          </div>
          <span className="online-dot" />
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <div className="breadcrumb">
              EduManage <span>/</span> {activePage}
            </div>
            <h2>
              {activePage === 'Dashboard'
                ? 'Overview'
                : activePage === 'Students'
                  ? 'Student Directory'
                  : 'Registration'}
            </h2>
            <p>Welcome back! Let's make today productive.</p>
          </div>

          <div className="topbar-right">
            <div className="date-chip">
              <span>✦</span> CAMPUS PORTAL
            </div>

            <div className="profile">
              <div className="profile-avatar">A</div>
              <div>
                <strong>Admin</strong>
                <small>Administrator</small>
              </div>
            </div>

            <button className="logout-button" onClick={handleLogout}>
              ↪ Logout
            </button>
          </div>
        </header>

        {/* DASHBOARD */}
        {activePage === 'Dashboard' && (
          <div className="page-content">
            <section className="welcome-banner">
              <div className="banner-content">
                <span className="welcome-tag">
                  ✦ YOUR CAMPUS AT A GLANCE
                </span>
                <h1>Education starts<br />with inspiration.</h1>
                <p>Manage your student community with confidence.</p>
                <button
                  onClick={() => {
                    resetForm()
                    setActivePage('Registration')
                  }}
                >
                  + Add New Student <span>→</span>
                </button>
              </div>

              <div className="banner-art">
                <div className="banner-glow" />
                <div className="banner-ring ring-one" />
                <div className="banner-ring ring-two" />
                <div className="banner-cap">🎓</div>
                <span className="banner-spark spark-a">✦</span>
                <span className="banner-spark spark-b">✧</span>
                <span className="banner-spark spark-c">✦</span>
                <div className="banner-orbit-card">
                  ✧ &nbsp; LEARN • GROW • LEAD
                </div>
              </div>

              <div className="banner-decoration">EDU</div>
            </section>

            <div className="section-heading">
              <div>
                <span className="eyebrow">CAMPUS INSIGHTS</span>
                <h2>Dashboard Overview</h2>
              </div>
              <span className="live-label"><span /> Live statistics</span>
            </div>

            <section className="stats-grid">
              <div className="stat-card stat-purple">
                <div className="stat-top">
                  <div className="stat-icon">♙</div>
                  <span className="stat-trend">LIVE ↗</span>
                </div>
                <p>Total Students</p>
                <h2>{students.length.toString().padStart(2, '0')}</h2>
                <small>Students in your campus</small>
                <div className="stat-watermark">♙</div>
              </div>

              <div className="stat-card stat-blue">
                <div className="stat-top">
                  <div className="stat-icon">▤</div>
                  <span className="stat-trend">COURSES</span>
                </div>
                <p>Total Courses</p>
                <h2>{totalCourses.toString().padStart(2, '0')}</h2>
                <small>Unique courses enrolled</small>
                <div className="stat-watermark">▤</div>
              </div>

              <div className="stat-card stat-green">
                <div className="stat-top">
                  <div className="stat-icon">✓</div>
                  <span className="stat-trend">SAVED</span>
                </div>
                <p>Registrations</p>
                <h2>{students.length.toString().padStart(2, '0')}</h2>
                <small>Successful registrations</small>
                <div className="stat-watermark">✓</div>
              </div>
            </section>

            <section className="analytics-grid">
              <div className="content-card analytics-card">
                <div className="card-heading">
                  <div>
                    <span className="eyebrow">COURSE DISTRIBUTION</span>
                    <h2>Student Analytics</h2>
                  </div>
                  <span className="chart-badge">BY COURSE</span>
                </div>

                {courseStats.length === 0 ? (
                  <div className="chart-empty">
                    <div>📊</div>
                    <strong>Your analytics will appear here</strong>
                    <p>Register students to see course distribution.</p>
                  </div>
                ) : (
                  <div className="chart-area">
                    {courseStats.map(([courseName, count], index) => (
                      <div className="chart-row" key={courseName}>
                        <div className="chart-label">
                          <span>{courseName}</span>
                          <strong>{count}</strong>
                        </div>
                        <div className="chart-track">
                          <div
                            className={`chart-fill chart-color-${index}`}
                            style={{
                              width: `${(count / maxCourseCount) * 100}%`
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="chart-footer">
                  <span><i /> Registered student count by course</span>
                  <strong>{students.length} total</strong>
                </div>
              </div>

              <div className="content-card quick-card">
                <span className="eyebrow">SHORTCUTS</span>
                <h2>Quick Actions</h2>
                <p>What would you like to do today?</p>

                <button
                  className="quick-action"
                  onClick={() => {
                    resetForm()
                    setActivePage('Registration')
                  }}
                >
                  <span className="quick-icon violet">＋</span>
                  <span>
                    <strong>New Registration</strong>
                    <small>Add a student record</small>
                  </span>
                  <span className="quick-arrow">↗</span>
                </button>

                <button
                  className="quick-action"
                  onClick={() => setActivePage('Students')}
                >
                  <span className="quick-icon cyan">♙</span>
                  <span>
                    <strong>Manage Students</strong>
                    <small>Explore student records</small>
                  </span>
                  <span className="quick-arrow">↗</span>
                </button>
              </div>
            </section>

            <section className="content-card recent-card">
              <div className="card-heading">
                <div>
                  <span className="eyebrow">CAMPUS COMMUNITY</span>
                  <h2>Recently Registered</h2>
                </div>
                <button
                  className="text-button"
                  onClick={() => setActivePage('Students')}
                >
                  View all students →
                </button>
              </div>

              {students.length === 0 ? (
                <div className="empty-state compact-empty">
                  <div className="empty-icon">🎓</div>
                  <h3>Your student community starts here</h3>
                  <p>Register your first student to see the latest activity.</p>
                  <button onClick={() => setActivePage('Registration')}>
                    Register First Student
                  </button>
                </div>
              ) : (
                <div className="recent-grid">
                  {students.slice(-3).reverse().map((student, index) => (
                    <div className="recent-student" key={student.id}>
                      <div className={`student-avatar avatar-${index % 4}`}>
                        {student.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="recent-info">
                        <strong>{student.name}</strong>
                        <small>{student.email}</small>
                      </div>
                      <span className="course-tag">{student.course}</span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {/* REGISTRATION */}
        {activePage === 'Registration' && (
          <div className="page-content">
            <div className="section-heading">
              <div>
                <span className="eyebrow">STUDENT MANAGEMENT</span>
                <h2>{editId !== null ? 'Update Student' : 'New Registration'}</h2>
              </div>
            </div>

            <section className="content-card registration-card">
              <div className="form-banner">
                <div className="form-banner-icon">✎</div>
                <div>
                  <span className="eyebrow">STUDENT DETAILS</span>
                  <h2>
                    {editId !== null
                      ? 'Update student information'
                      : 'Welcome to the community!'}
                  </h2>
                  <p>Fill in the details below to create a student record.</p>
                </div>
              </div>

              <form onSubmit={addStudent} className="student-form">
                <div className="form-group">
                  <label>STUDENT NAME</label>
                  <input
                    placeholder="Enter full name"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>EMAIL ADDRESS</label>
                  <input
                    type="email"
                    placeholder="student@example.com"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group full-width">
                  <label>COURSE NAME</label>
                  <input
                    placeholder="e.g. Computer Science"
                    value={course}
                    onChange={e => setCourse(e.target.value)}
                    required
                  />
                </div>

                <div className="form-buttons">
                  {editId !== null && (
                    <button
                      type="button"
                      className="cancel-button"
                      onClick={() => {
                        resetForm()
                        setActivePage('Students')
                      }}
                    >
                      Cancel
                    </button>
                  )}

                  <button type="submit" className="submit-button">
                    {editId !== null ? '✓ Save Changes' : '+ Register Student'}
                  </button>
                </div>
              </form>
            </section>
          </div>
        )}

        {/* STUDENTS */}
        {activePage === 'Students' && (
          <div className="page-content">
            <div className="section-heading directory-title">
              <div>
                <span className="eyebrow">YOUR CAMPUS COMMUNITY</span>
                <h2>Student Directory</h2>
                <p className="heading-subtitle">
                  View and manage all registered students.
                </p>
              </div>

              <button
                className="primary-button"
                onClick={() => {
                  resetForm()
                  setActivePage('Registration')
                }}
              >
                + Add Student
              </button>
            </div>

            <section className="content-card directory-card">
              <div className="directory-heading">
                <div>
                  <h2>
                    All Students{' '}
                    <span className="count-pill">{filteredStudents.length}</span>
                  </h2>
                  <p>Search, edit and manage student records.</p>
                </div>

                <div className="search-box">
                  <span>⌕</span>
                  <input
                    placeholder="Search name, email or course..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                  />
                  {search && (
                    <button onClick={() => setSearch('')}>×</button>
                  )}
                </div>
              </div>

              {filteredStudents.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">👥</div>
                  <h3>
                    {students.length === 0
                      ? 'No students registered yet'
                      : 'No matching students'}
                  </h3>
                  <p>
                    {students.length === 0
                      ? 'Start building your campus community today.'
                      : 'Try a different search term.'}
                  </p>

                  {students.length === 0 && (
                    <button onClick={() => setActivePage('Registration')}>
                      + Register Student
                    </button>
                  )}
                </div>
              ) : (
                <div className="student-grid">
                  {filteredStudents.map((student, index) => (
                    <article className="student-profile-card" key={student.id}>
                      <div className="student-card-top">
                        <div className={`student-avatar large-avatar avatar-${index % 4}`}>
                          {student.name.charAt(0).toUpperCase()}
                        </div>
                        <span className="status-tag"><i /> Active</span>
                      </div>

                      <h3>{student.name}</h3>
                      <p className="student-email">{student.email}</p>

                      <div className="student-course-line">
                        <span>COURSE</span>
                        <strong>{student.course}</strong>
                      </div>

                      <div className="student-card-actions">
                        <button
                          className="edit-button"
                          onClick={() => editStudent(student)}
                        >
                          ✎ Edit
                        </button>
                        <button
                          className="delete-button"
                          onClick={() => deleteStudent(student.id)}
                        >
                          ⌫ Delete
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        <footer className="footer">
          <span>© 2026 EduManage. All rights reserved.</span>
          <span>Crafted with ♥ for better education</span>
        </footer>
      </main>
    </div>
  )
}

export default App
