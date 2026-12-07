
import { useEffect, useState } from 'react'
import { api } from './api.js'

const isStaging = window.location.hostname.includes('-dev.')

export default function App() {
  const [user, setUser] = useState(null)

  // Light and dark mode preference
  const [theme, setTheme] = useState(
    () => localStorage.getItem('bangkatanaw-theme') || 'light'
  )

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('bangkatanaw-theme', theme)
  }, [theme])

  // Login
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  // Boats
  const [boats, setBoats] = useState([])
  const [boatName, setBoatName] = useState('')
  const [registration, setRegistration] = useState('')
  const [capacity, setCapacity] = useState('')
  const [editingId, setEditingId] = useState(null)

  // Trips
  const [trips, setTrips] = useState([])
  const [tripBoat, setTripBoat] = useState('')
  const [departure, setDeparture] = useState('')
  const [origin, setOrigin] = useState('')
  const [destination, setDestination] = useState('')
  const [editingTripId, setEditingTripId] = useState(null)

  // Passengers
  const [passengers, setPassengers] = useState([])
  const [passengerTrip, setPassengerTrip] = useState('')
  const [passengerName, setPassengerName] = useState('')
  const [passengerAge, setPassengerAge] = useState('')
  const [passengerGender, setPassengerGender] = useState('')
  const [passengerContact, setPassengerContact] = useState('')
  const [editingPassengerId, setEditingPassengerId] = useState(null)
  const [passengerSearch, setPassengerSearch] = useState('')
  const [passengerPage, setPassengerPage] = useState(1)
  const passengersPerPage = 20

  // Profile
  const [profileName, setProfileName] = useState('')
  const [profileEmail, setProfileEmail] = useState('')
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')

  // Port Officer user management
  const [managedUsers, setManagedUsers] = useState([])
  const [newUserName, setNewUserName] = useState('')
  const [newUserEmail, setNewUserEmail] = useState('')
  const [newUserPassword, setNewUserPassword] = useState('')
  const [newUserRole, setNewUserRole] = useState('boat_operator')
  const [editingUserId, setEditingUserId] = useState(null)
  const [editingUserName, setEditingUserName] = useState('')
  const [editingUserEmail, setEditingUserEmail] = useState('')
  const [editingUserRole, setEditingUserRole] = useState('boat_operator')
  const [editingUserPassword, setEditingUserPassword] = useState('')

  // General
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  const isOperator = user?.role === 'boat_operator'
  const isOfficer = user?.role === 'port_officer'

  // Check login session
  useEffect(() => {
    async function checkLogin() {
      try {
        const result = await api.get('me.php')
        setUser(result.user)
      } catch {
        setUser(null)
      } finally {
        setLoading(false)
      }
    }

    checkLogin()
  }, [])

  // Load data after login
  useEffect(() => {
    if (user) {
      setProfileName(user.full_name || '')
      setProfileEmail(user.email || '')
      loadBoats()
      loadTrips()
      loadPassengers()
      if (user.role === 'port_officer') loadUsers()
    }
  }, [user])

  async function loadBoats() {
    try {
      const result = await api.get('boats.php')
      setBoats(result.boats || [])
    } catch (e) {
      setError(e.message)
    }
  }

  async function loadTrips() {
    try {
      const result = await api.get('trips.php')
      setTrips(result.trips || [])
    } catch (e) {
      setError(e.message)
    }
  }

  async function loadPassengers() {
    try {
      const result = await api.get('passengers.php')
      setPassengers(result.passengers || [])
      setPassengerPage(1)
    } catch (e) {
      setError(e.message)
    }
  }

  async function loadUsers() {
    try {
      const result = await api.get('users.php')
      setManagedUsers(result.users || [])
    } catch (e) {
      setError(e.message)
    }
  }

  async function handleProfileSubmit(e) {
    e.preventDefault()
    setError('')
    setSuccess('')
    try {
      const result = await api.put('profile.php', {
        full_name: profileName,
        email: profileEmail,
        current_password: currentPassword,
        new_password: newPassword
      })
      setUser(result.user)
      setProfileName(result.user.full_name)
      setProfileEmail(result.user.email)
      setCurrentPassword('')
      setNewPassword('')
      setSuccess('Profile updated successfully!')
    } catch (e) {
      setError(e.message)
    }
  }

  function resetManagedUserForm() {
    setNewUserName('')
    setNewUserEmail('')
    setNewUserPassword('')
    setNewUserRole('boat_operator')
  }

  async function handleCreateUser(e) {
    e.preventDefault()
    setError('')
    setSuccess('')
    try {
      await api.post('users.php', {
        full_name: newUserName,
        email: newUserEmail,
        password: newUserPassword,
        role: newUserRole
      })
      resetManagedUserForm()
      await loadUsers()
      setSuccess('User account created successfully!')
    } catch (e) {
      setError(e.message)
    }
  }

  function startEditUser(account) {
    setEditingUserId(account.id)
    setEditingUserName(account.full_name)
    setEditingUserEmail(account.email)
    setEditingUserRole(account.role)
    setEditingUserPassword('')
  }

  async function saveManagedUser(id) {
    setError('')
    setSuccess('')
    try {
      await api.put(`users.php?id=${id}`, {
        full_name: editingUserName,
        email: editingUserEmail,
        role: editingUserRole,
        password: editingUserPassword
      })
      setEditingUserId(null)
      setEditingUserPassword('')
      await loadUsers()
      setSuccess('User account updated successfully!')
    } catch (e) {
      setError(e.message)
    }
  }

  async function deleteManagedUser(account) {
    if (!confirm(`Delete the account for ${account.full_name}? This cannot be undone.`)) return
    setError('')
    setSuccess('')
    try {
      await api.del(`users.php?id=${account.id}`)
      await loadUsers()
      setSuccess('User account deleted successfully!')
    } catch (e) {
      setError(e.message)
    }
  }

  // Login
  async function handleLogin(e) {
    e.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      const result = await api.post('login.php', {
        email,
        password
      })

      setUser(result.user)
      setPassword('')
    } catch (e) {
      setError(e.message)
    } finally {
      setSubmitting(false)
    }
  }

  // Logout
  async function handleLogout() {
    try {
      await api.post('logout.php', {})

      setUser(null)
      setBoats([])
      setTrips([])
      setPassengers([])
      setEmail('')
      setPassword('')
      setError('')
      setSuccess('')

      resetForm()
      resetTripForm()
      resetPassengerForm()
    } catch (e) {
      setError(e.message)
    }
  }

  // Boat form
  function resetForm() {
    setBoatName('')
    setRegistration('')
    setCapacity('')
    setEditingId(null)
  }

  async function handleBoatSubmit(e) {
    e.preventDefault()
    setError('')
    setSuccess('')

    const details = {
      boat_name: boatName,
      registration_number: registration,
      capacity: Number(capacity)
    }

    try {
      if (editingId) {
        await api.put(`boats.php?id=${editingId}`, details)
        setSuccess('Boat updated successfully!')
      } else {
        await api.post('boats.php', details)
        setSuccess('Boat added successfully!')
      }

      resetForm()
      await loadBoats()
    } catch (e) {
      setError(e.message)
    }
  }

  function editBoat(boat) {
    setEditingId(boat.id)
    setBoatName(boat.boat_name)
    setRegistration(boat.registration_number)
    setCapacity(String(boat.capacity))
    setError('')
    setSuccess('')
  }

  async function deleteBoat(id) {
    if (!confirm('Are you sure you want to delete this boat?')) {
      return
    }

    setError('')
    setSuccess('')

    try {
      await api.del(`boats.php?id=${id}`)
      setSuccess('Boat deleted successfully!')
      await loadBoats()
    } catch (e) {
      setError(e.message)
    }
  }

  // Trip form
  function resetTripForm() {
    setTripBoat('')
    setDeparture('')
    setOrigin('')
    setDestination('')
    setEditingTripId(null)
  }

  async function handleTripSubmit(e) {
    e.preventDefault()
    setError('')
    setSuccess('')

    const details = {
      boat_id: Number(tripBoat),
      departure_time: departure.replace('T', ' '),
      origin,
      destination
    }

    try {
      if (editingTripId) {
        await api.put(`trips.php?id=${editingTripId}`, details)
        setSuccess('Trip updated successfully!')
      } else {
        await api.post('trips.php', details)
        setSuccess('Trip created successfully!')
      }

      resetTripForm()
      await loadTrips()
    } catch (e) {
      setError(e.message)
    }
  }

  function editTrip(trip) {
    setEditingTripId(trip.id)
    setTripBoat(String(trip.boat_id))
    setDeparture(
      trip.departure_time.replace(' ', 'T').slice(0, 16)
    )
    setOrigin(trip.origin)
    setDestination(trip.destination)
    setError('')
    setSuccess('')
  }

  async function deleteTrip(id) {
    if (!confirm('Are you sure you want to delete this trip?')) {
      return
    }

    setError('')
    setSuccess('')

    try {
      await api.del(`trips.php?id=${id}`)
      setSuccess('Trip deleted successfully!')
      await loadTrips()
      await loadPassengers()
    } catch (e) {
      setError(e.message)
    }
  }

  // Port Officer: Approve or cancel trip
  async function handleTripAction(tripId, action) {
    setError('')
    setSuccess('')

    let reason = ''

    if (action === 'approve') {
      if (!confirm('Are you sure you want to approve this manifest?')) {
        return
      }
    }

    if (action === 'cancel') {
      reason = prompt(
        'Enter cancellation reason (e.g. Bad weather):'
      )

      if (!reason || !reason.trim()) {
        return
      }
    }

    try {
      await api.post('trip_actions.php', {
        trip_id: Number(tripId),
        action,
        reason
      })

      setSuccess(
        action === 'approve'
          ? 'Manifest approved successfully!'
          : 'Trip cancelled successfully!'
      )

      await loadTrips()
    } catch (e) {
      setError(e.message)
    }
  }

  // Boat Operator: Depart approved trip
  async function handleDepartTrip(tripId) {
    setError('')
    setSuccess('')

    if (!confirm('Are you sure this boat is ready to depart?')) {
      return
    }

    try {
      await api.post('depart_trip.php', {
        trip_id: Number(tripId)
      })

      setSuccess('Trip marked as departed successfully!')
      await loadTrips()
    } catch (e) {
      setError(e.message)
    }
  }

  // Passenger form
  function resetPassengerForm() {
    setPassengerTrip('')
    setPassengerName('')
    setPassengerAge('')
    setPassengerGender('')
    setPassengerContact('')
    setEditingPassengerId(null)
  }

  async function handlePassengerSubmit(e) {
    e.preventDefault()
    setError('')
    setSuccess('')

    const details = {
      trip_id: Number(passengerTrip),
      full_name: passengerName,
      age: Number(passengerAge),
      gender: passengerGender,
      contact_number: passengerContact
    }

    try {
      if (editingPassengerId) {
        await api.put(
          `passengers.php?id=${editingPassengerId}`,
          details
        )
        setSuccess('Passenger updated successfully!')
      } else {
        await api.post('passengers.php', details)
        setSuccess('Passenger added successfully!')
      }

      resetPassengerForm()
      await loadPassengers()
    } catch (e) {
      setError(e.message)
    }
  }

  function editPassenger(passenger) {
    setEditingPassengerId(passenger.id)
    setPassengerTrip(String(passenger.trip_id))
    setPassengerName(passenger.full_name)
    setPassengerAge(String(passenger.age))
    setPassengerGender(passenger.gender)
    setPassengerContact(passenger.contact_number)
    setError('')
    setSuccess('')
  }

  async function deletePassenger(id) {
    if (!confirm('Are you sure you want to delete this passenger?')) {
      return
    }

    setError('')
    setSuccess('')

    try {
      await api.del(`passengers.php?id=${id}`)
      setSuccess('Passenger deleted successfully!')
      await loadPassengers()
    } catch (e) {
      setError(e.message)
    }
  }

  // Selected trip and capacity information
  const selectedTrip = trips.find(
    (trip) => String(trip.id) === String(passengerTrip)
  )

  const selectedBoat = selectedTrip
    ? boats.find(
        (boat) => String(boat.id) === String(selectedTrip.boat_id)
      )
    : null

  const selectedPassengerCount = passengers.filter(
    (passenger) => String(passenger.trip_id) === String(passengerTrip)
  ).length

  const remainingCapacity = selectedBoat
    ? Math.max(
        0,
        Number(selectedBoat.capacity) - selectedPassengerCount
      )
    : 0

  // Passenger search and trip filter
  const visiblePassengers = passengers.filter((passenger) => {
    const matchesTrip =
      !passengerTrip ||
      String(passenger.trip_id) === String(passengerTrip)

    const search = passengerSearch.toLowerCase().trim()

    const matchesSearch =
      String(passenger.full_name || '')
        .toLowerCase()
        .includes(search) ||
      String(passenger.contact_number || '')
        .toLowerCase()
        .includes(search)

    return matchesTrip && matchesSearch
  })

  // Passenger pagination
  const totalPassengerPages = Math.ceil(
    visiblePassengers.length / passengersPerPage
  )

  const paginatedPassengers = visiblePassengers.slice(
    (passengerPage - 1) * passengersPerPage,
    passengerPage * passengersPerPage
  )

  // Loading screen
  if (loading) {
    return <main className="wrap">Loading...</main>
  }

  return (
    <div className={user ? 'app-shell' : 'login-shell'}>
      {user && (
        <aside className="sidebar">
          <div className="sidebar-brand">
            <div className="brand-mark">BT</div>
            <div>
              <strong>BangkaTanaw</strong>
              <span>Passenger Manifest</span>
            </div>
          </div>

          <p className="sidebar-label">WORKSPACE</p>
          <nav className="sidebar-nav">
            <a href="#dashboard">Overview</a>
            <a href="#boats">Boat Management</a>
            <a href="#trips">Trip Management</a>
            <a href="#passengers">Passenger Manifest</a>
            <a href="#profile">My Profile</a>
            {isOfficer && <a href="#users">User Management</a>}
          </nav>

          <div className="sidebar-note">
            <span className="sidebar-note-icon">⚓</span>
            <strong>Safe journeys start here.</strong>
            <span>Keep every trip organized and every passenger accounted for.</span>
          </div>
        </aside>
      )}

      <main className={`wrap ${user ? 'dashboard-main' : 'login-main'}`}>
        <div className="topbar">
          <div className="topbar-brand">
            <span className="topbar-mark">BT</span>
            <span>BangkaTanaw</span>
          </div>
          <button
            type="button"
            className="theme-toggle"
            onClick={() => setTheme((current) => current === 'light' ? 'dark' : 'light')}
          >
            {theme === 'light' ? '🌙 Dark Mode' : '☀️ Light Mode'}
          </button>
        </div>

      {isStaging && (
        <div className="staging">
          STAGING: Development Version
        </div>
      )}

      {!user ? (
        <section>
          <h1>BangkaTanaw</h1>

          <p className="muted">
            Pump Boat Passenger Manifest System
          </p>

          <h2>Login</h2>

          <form onSubmit={handleLogin}>
            <div className="login-field">
              <label>Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                required
              />
            </div>

            <div className="login-field">
              <label>Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
              />
            </div>

            {error && <p className="error">{error}</p>}

            <button type="submit" disabled={submitting}>
              {submitting ? 'Logging in...' : 'Login'}
            </button>
          </form>
        </section>
      ) : (
        <section>
          <h1>BangkaTanaw</h1>

          <p className="muted">
            Welcome, {user.full_name}!
          </p>

          <div id="dashboard" className="dashboard-heading">
            <div>
              <p className="eyebrow">YOUR WORKSPACE</p>
              <h2>
                {isOperator
                  ? 'Boat Operator Dashboard'
                  : 'Port Officer Dashboard'}
              </h2>
              <p className="muted">Welcome back, {user.full_name}. Here's your operations overview.</p>
            </div>
            <div className="user-chip">
              <span className="user-avatar">{(user.full_name || 'U').charAt(0).toUpperCase()}</span>
              <span>
                <strong>{user.full_name}</strong>
                <small>{user.role.replace('_', ' ')}</small>
              </span>
            </div>
          </div>

          <div className="summary-grid">
            <article className="summary-card">
              <span className="summary-icon">⛴</span>
              <span className="summary-label">Registered Boats</span>
              <strong>{boats.length}</strong>
            </article>
            <article className="summary-card">
              <span className="summary-icon">🧭</span>
              <span className="summary-label">Total Trips</span>
              <strong>{trips.length}</strong>
            </article>
            <article className="summary-card">
              <span className="summary-icon">👥</span>
              <span className="summary-label">Passengers</span>
              <strong>{passengers.length}</strong>
            </article>
            <article className="summary-card">
              <span className="summary-icon">⏳</span>
              <span className="summary-label">Awaiting Approval</span>
              <strong>{trips.filter((trip) => trip.status === 'scheduled').length}</strong>
            </article>
          </div>

          <div className="account-details">
            <span>Email: {user.email}</span>
            <span>Role: {user.role.replace('_', ' ')}</span>
          </div>

          {error && <p className="error">⚠ {error}</p>}
          {success && <p className="success">{success}</p>}

          <section id="profile" className="feature-panel">
            <div className="feature-heading">
              <div>
                <p className="eyebrow">ACCOUNT SETTINGS</p>
                <h2 className="section-heading">My Profile</h2>
                <p className="muted">Update your own account details. Your role cannot be changed here.</p>
              </div>
            </div>
            <form onSubmit={handleProfileSubmit} className="feature-form">
              <div className="login-field">
                <label>Full Name</label>
                <input value={profileName} onChange={(e) => setProfileName(e.target.value)} maxLength="150" required />
              </div>
              <div className="login-field">
                <label>Email Address</label>
                <input type="email" value={profileEmail} onChange={(e) => setProfileEmail(e.target.value)} maxLength="150" required />
              </div>
              <div className="login-field">
                <label>Current Password (required only when changing password)</label>
                <input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} autoComplete="current-password" />
              </div>
              <div className="login-field">
                <label>New Password (leave blank to keep current password)</label>
                <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} minLength="8" autoComplete="new-password" />
              </div>
              <button type="submit">Save Profile</button>
            </form>
          </section>

          {isOfficer && (
            <section id="users" className="feature-panel">
              <div className="feature-heading">
                <div>
                  <p className="eyebrow">PORT OFFICER ONLY</p>
                  <h2 className="section-heading">User Management</h2>
                  <p className="muted">Create, update, and remove Boat Operator and Port Officer accounts. You cannot edit or delete your own account here.</p>
                </div>
              </div>

              <h3>Create User Account</h3>
              <form onSubmit={handleCreateUser} className="feature-form user-create-form">
                <div className="login-field">
                  <label>Full Name</label>
                  <input value={newUserName} onChange={(e) => setNewUserName(e.target.value)} maxLength="150" required />
                </div>
                <div className="login-field">
                  <label>Email Address</label>
                  <input type="email" value={newUserEmail} onChange={(e) => setNewUserEmail(e.target.value)} maxLength="150" required />
                </div>
                <div className="login-field">
                  <label>Temporary Password (minimum 8 characters)</label>
                  <input type="password" value={newUserPassword} onChange={(e) => setNewUserPassword(e.target.value)} minLength="8" required />
                </div>
                <div className="login-field">
                  <label>Role</label>
                  <select value={newUserRole} onChange={(e) => setNewUserRole(e.target.value)}>
                    <option value="boat_operator">Boat Operator</option>
                    <option value="port_officer">Port Officer</option>
                  </select>
                </div>
                <button type="submit">Create Account</button>
              </form>

              <h3>Registered Users ({managedUsers.length})</h3>
              {managedUsers.length === 0 ? <p className="muted">No user accounts found.</p> : (
                <div className="user-list">
                  {managedUsers.map((account) => (
                    <article className="user-card" key={account.id}>
                      {editingUserId === Number(account.id) ? (
                        <div className="user-edit-grid">
                          <div className="login-field"><label>Full Name</label><input value={editingUserName} onChange={(e) => setEditingUserName(e.target.value)} required /></div>
                          <div className="login-field"><label>Email</label><input type="email" value={editingUserEmail} onChange={(e) => setEditingUserEmail(e.target.value)} required /></div>
                          <div className="login-field"><label>Role</label><select value={editingUserRole} onChange={(e) => setEditingUserRole(e.target.value)}><option value="boat_operator">Boat Operator</option><option value="port_officer">Port Officer</option></select></div>
                          <div className="login-field"><label>New Password (optional)</label><input type="password" minLength="8" value={editingUserPassword} onChange={(e) => setEditingUserPassword(e.target.value)} placeholder="Leave blank to keep current" /></div>
                          <div className="actions"><button type="button" onClick={() => saveManagedUser(account.id)}>Save Changes</button><button type="button" className="ghost" onClick={() => setEditingUserId(null)}>Cancel</button></div>
                        </div>
                      ) : (
                        <>
                          <div className="user-card-info">
                            <strong>{account.full_name}</strong>
                            <span>{account.email}</span>
                            <small>{account.role === 'port_officer' ? 'Port Officer' : 'Boat Operator'}{Number(account.id) === Number(user.id) ? ' · You' : ''}</small>
                          </div>
                          {Number(account.id) !== Number(user.id) && <div className="actions"><button type="button" className="ghost" onClick={() => startEditUser(account)}>Edit</button><button type="button" className="danger" onClick={() => deleteManagedUser(account)}>Delete</button></div>}
                        </>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </section>
          )}

          <hr />

          {/* BOAT MANAGEMENT */}
          <h2 id="boats" className="section-heading">Boat Management</h2>

          {isOperator && (
            <>
              <h3>
                {editingId ? 'Edit Boat' : 'Add New Boat'}
              </h3>

              <form onSubmit={handleBoatSubmit}>
                <div className="login-field">
                  <label>Boat Name</label>
                  <input
                    value={boatName}
                    onChange={(e) => setBoatName(e.target.value)}
                    placeholder="Enter boat name"
                    required
                  />
                </div>

                <div className="login-field">
                  <label>Registration Number</label>
                  <input
                    value={registration}
                    onChange={(e) => setRegistration(e.target.value)}
                    placeholder="Enter registration number"
                    required
                  />
                </div>

                <div className="login-field">
                  <label>Passenger Capacity</label>
                  <input
                    type="number"
                    min="1"
                    value={capacity}
                    onChange={(e) => setCapacity(e.target.value)}
                    placeholder="Enter maximum passengers"
                    required
                  />
                </div>

                <button type="submit">
                  {editingId ? 'Update Boat' : 'Add Boat'}
                </button>

                {editingId && (
                  <button
                    type="button"
                    className="ghost"
                    onClick={resetForm}
                  >
                    Cancel Edit
                  </button>
                )}
              </form>
            </>
          )}

          <h3>Boat List</h3>

          {boats.length === 0 ? (
            <p className="muted">No boats registered yet.</p>
          ) : (
            <ul className="list">
              {boats.map((boat) => (
                <li key={boat.id}>
                  <div>
                    <strong>{boat.boat_name}</strong>
                    <p>Registration: {boat.registration_number}</p>
                    <p>Capacity: {boat.capacity} passengers</p>
                  </div>

                  {isOperator && (
                    <div className="actions">
                      <button
                        type="button"
                        className="ghost"
                        onClick={() => editBoat(boat)}
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        className="ghost danger"
                        onClick={() => deleteBoat(boat.id)}
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}

          <hr />

          {/* TRIP MANAGEMENT */}
          <h2 id="trips" className="section-heading">Trip Management</h2>

          {isOperator && (
            <>
              <h3>
                {editingTripId ? 'Edit Trip' : 'Create New Trip'}
              </h3>

              <form onSubmit={handleTripSubmit}>
                <div className="login-field">
                  <label>Select Boat</label>
                  <select
                    value={tripBoat}
                    onChange={(e) => setTripBoat(e.target.value)}
                    required
                  >
                    <option value="">Choose your boat</option>

                    {boats.map((boat) => (
                      <option key={boat.id} value={boat.id}>
                        {boat.boat_name} (Capacity: {boat.capacity})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="login-field">
                  <label>Departure Date and Time</label>
                  <input
                    type="datetime-local"
                    value={departure}
                    onChange={(e) => setDeparture(e.target.value)}
                    required
                  />
                </div>

                <div className="login-field">
                  <label>Origin</label>
                  <input
                    value={origin}
                    onChange={(e) => setOrigin(e.target.value)}
                    placeholder="Enter origin"
                    required
                  />
                </div>

                <div className="login-field">
                  <label>Destination</label>
                  <input
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    placeholder="Enter destination"
                    required
                  />
                </div>

                <button type="submit" disabled={boats.length === 0}>
                  {editingTripId ? 'Update Trip' : 'Create Trip'}
                </button>

                {editingTripId && (
                  <button
                    type="button"
                    className="ghost"
                    onClick={resetTripForm}
                  >
                    Cancel Edit
                  </button>
                )}

                {boats.length === 0 && (
                  <p className="muted">
                    Add a boat before creating a trip.
                  </p>
                )}
              </form>
            </>
          )}

          <h3>Trip List</h3>

          {trips.length === 0 ? (
            <p className="muted">No trips created yet.</p>
          ) : (
            <ul className="list">
              {trips.map((trip) => (
                <li key={trip.id}>
                  <div>
                    <strong>{trip.boat_name}</strong>
                    <p>Departure: {trip.departure_time}</p>
                    <p>
                      Route: {trip.origin} to {trip.destination}
                    </p>
                    <p>
                      Status:{' '}
<span className={`status-badge status-${trip.status}`}>
  {trip.status}
</span>
                    </p>
                  </div>

                  {/* OPERATOR ACTIONS */}
                  {isOperator && (
                    <div className="actions">
                      {trip.status === 'scheduled' && (
                        <>
                          <button
                            type="button"
                            className="ghost"
                            onClick={() => editTrip(trip)}
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            className="ghost danger"
                            onClick={() => deleteTrip(trip.id)}
                          >
                            Delete
                          </button>
                        </>
                      )}

                      {trip.status === 'approved' && (
                        <button
                          type="button"
                          onClick={() => handleDepartTrip(trip.id)}
                        >
                          Depart Trip
                        </button>
                      )}
                    </div>
                  )}

                  {/* PORT OFFICER ACTIONS */}
                  {isOfficer && (
                    <div className="actions">
                      {trip.status === 'scheduled' && (
                        <button
                          type="button"
                          onClick={() =>
                            handleTripAction(trip.id, 'approve')
                          }
                        >
                          Approve Manifest
                        </button>
                      )}

                      {(trip.status === 'scheduled' ||
                        trip.status === 'approved') && (
                        <button
                          type="button"
                          className="ghost danger"
                          onClick={() =>
                            handleTripAction(trip.id, 'cancel')
                          }
                        >
                          Cancel Trip
                        </button>
                      )}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}

          <hr />

          {/* PASSENGER MANAGEMENT */}
          <h2 id="passengers" className="section-heading">Passenger Management</h2>

          {isOperator && (
            <>
              <h3>
                {editingPassengerId
                  ? 'Edit Passenger'
                  : 'Add New Passenger'}
              </h3>

              <form onSubmit={handlePassengerSubmit}>
                <div className="login-field">
                  <label>Select Trip</label>
                  <select
                    value={passengerTrip}
                    onChange={(e) => setPassengerTrip(e.target.value)}
                    required
                    disabled={Boolean(editingPassengerId)}
                  >
                    <option value="">Choose a trip</option>

                    {trips
                      .filter((trip) => trip.status === 'scheduled')
                      .map((trip) => (
                        <option key={trip.id} value={trip.id}>
                          {trip.boat_name}: {trip.origin} to {trip.destination}
                        </option>
                      ))}
                  </select>
                </div>

                {selectedTrip && selectedBoat && (
                  <p className="muted">
                    Passengers: {selectedPassengerCount} / {selectedBoat.capacity}
                    <br />
                    Remaining capacity: {remainingCapacity}
                  </p>
                )}

                <div className="login-field">
                  <label>Passenger Full Name</label>
                  <input
                    value={passengerName}
                    onChange={(e) => setPassengerName(e.target.value)}
                    placeholder="Enter full name"
                    required
                  />
                </div>

                <div className="login-field">
                  <label>Age</label>
                  <input
                    type="number"
                    min="1"
                    max="120"
                    value={passengerAge}
                    onChange={(e) => setPassengerAge(e.target.value)}
                    placeholder="Enter age"
                    required
                  />
                </div>

                <div className="login-field">
                  <label>Gender</label>
                  <select
                    value={passengerGender}
                    onChange={(e) => setPassengerGender(e.target.value)}
                    required
                  >
                    <option value="">Select gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="login-field">
                  <label>Contact Number</label>
                  <input
                    type="tel"
                    value={passengerContact}
                    onChange={(e) => setPassengerContact(e.target.value)}
                    placeholder="Enter contact number"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={
                    !editingPassengerId &&
                    (!passengerTrip || remainingCapacity <= 0)
                  }
                >
                  {editingPassengerId
                    ? 'Update Passenger'
                    : 'Add Passenger'}
                </button>

                {editingPassengerId && (
                  <button
                    type="button"
                    className="ghost"
                    onClick={resetPassengerForm}
                  >
                    Cancel Edit
                  </button>
                )}
              </form>
            </>
          )}

          <h3>Passenger List</h3>

          {/* SEARCH PASSENGER */}
          <div className="login-field">
            <label>Search Passenger</label>
            <input
              type="text"
              value={passengerSearch}
              onChange={(e) => {
                setPassengerSearch(e.target.value)
                setPassengerPage(1)
              }}
              placeholder="Search name or contact number"
            />
          </div>

          {/* FILTER BY TRIP */}
          <div className="login-field">
            <label>Filter by Trip</label>
            <select
              value={passengerTrip}
              onChange={(e) => {
                setPassengerTrip(e.target.value)
                setPassengerPage(1)
                setEditingPassengerId(null)
                setPassengerName('')
                setPassengerAge('')
                setPassengerGender('')
                setPassengerContact('')
              }}
            >
              <option value="">All trips</option>

              {trips.map((trip) => (
                <option key={trip.id} value={trip.id}>
                  {trip.boat_name}: {trip.origin} to {trip.destination}
                </option>
              ))}
            </select>
          </div>

          {visiblePassengers.length === 0 ? (
            <p className="muted">
              No matching passengers found.
            </p>
          ) : (
            <>
              <ul className="list">
                {paginatedPassengers.map((passenger) => (
                  <li key={passenger.id}>
                    <div>
                      <strong>{passenger.full_name}</strong>
                      <p>Age: {passenger.age}</p>
                      <p>Gender: {passenger.gender}</p>
                      <p>Contact: {passenger.contact_number}</p>
                      <p>
                        Trip: {passenger.origin} to {passenger.destination}
                      </p>
                    </div>

                    {isOperator && (
                      <div className="actions">
                        <button
                          type="button"
                          className="ghost"
                          onClick={() => editPassenger(passenger)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="ghost danger"
                          onClick={() => deletePassenger(passenger.id)}
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </li>
                ))}
              </ul>

              {/* PAGINATION */}
              <div className="actions">
                <button
                  type="button"
                  className="ghost"
                  disabled={passengerPage <= 1}
                  onClick={() =>
                    setPassengerPage((page) => page - 1)
                  }
                >
                  Previous
                </button>

                <span>
                  Page {passengerPage} of {totalPassengerPages}
                </span>

                <button
                  type="button"
                  className="ghost"
                  disabled={passengerPage >= totalPassengerPages}
                  onClick={() =>
                    setPassengerPage((page) => page + 1)
                  }
                >
                  Next
                </button>
              </div>
            </>
          )}

          <hr />

          <button type="button" onClick={handleLogout}>
            Logout
          </button>
        </section>
      )}
      </main>
    </div>
  )
}
