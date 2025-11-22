import React, { useState, useEffect } from "react"
import axios from "axios"
import FilterBar from "../Common/FilterBar"
import UserTable from "./UserTable"

const UserManagement = () => {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [filters, setFilters] = useState({
    name: "",
    email: "",
    address: "",
    role: "",
    sort: "created_at",
    order: "desc",
  })
  const [showAddUser, setShowAddUser] = useState(false)

  useEffect(() => {
    fetchUsers()
  }, [filters])

  const fetchUsers = async () => {
    try {
      const params = new URLSearchParams()
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.append(key, value)
      })

      const response = await axios.get(`/api/admin/users?${params}`)
      setUsers(response.data)
    } catch (error) {
      setError("Failed to load users")
    } finally {
      setLoading(false)
    }
  }

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }))
  }

  const handleSort = (column) => {
    setFilters((prev) => ({
      ...prev,
      sort: column,
      order: prev.sort === column && prev.order === "asc" ? "desc" : "asc",
    }))
  }

  const handleDeleteUser = async (userId, userName) => {
    if (
      !window.confirm(
        `Are you sure you want to delete user "${userName}"?\n\nThis will also delete:\n- All ratings submitted by this user\n- All stores owned by this user (if owner)\n\nThis action cannot be undone.`
      )
    ) {
      return
    }

    try {
      await axios.delete(`/api/admin/users/${userId}`)
      setError("")
      fetchUsers() // Refresh the list
    } catch (error) {
      if (error.response?.status === 404) {
        setError("User not found. The list will be refreshed.")
        fetchUsers() // Refresh to sync with database
      } else {
        setError(
          error.response?.data?.error ||
            "Failed to delete user. They may be referenced by other records."
        )
      }
    }
  }

  if (loading) return <div className="loading">Loading users...</div>

  return (
    <div>
      <div className="flex-between mb-2">
        <h1>User Management</h1>
        <button
          onClick={() => setShowAddUser(true)}
          className="btn btn-primary"
        >
          Add New User
        </button>
      </div>

      {error && <div className="error">{error}</div>}

      <div className="table-container">
        <div className="table-header">
          <h2>All Users</h2>
        </div>

        <div style={{ padding: "1rem" }}>
          <FilterBar
            filters={filters}
            onFilterChange={handleFilterChange}
            showRoleFilter={true}
          />

          <UserTable
            users={users}
            filters={filters}
            onSort={handleSort}
            onDelete={handleDeleteUser}
          />
        </div>
      </div>

      {showAddUser && (
        <AddUserModal
          onClose={() => setShowAddUser(false)}
          onSuccess={() => {
            setShowAddUser(false)
            fetchUsers()
          }}
        />
      )}
    </div>
  )
}

const AddUserModal = ({ onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    address: "",
    role: "user",
  })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  const validateForm = () => {
    const newErrors = {}

    if (
      !formData.name ||
      formData.name.length < 20 ||
      formData.name.length > 60
    ) {
      newErrors.name = "Name must be between 20 and 60 characters"
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!formData.email || !emailRegex.test(formData.email)) {
      newErrors.email = "Please enter a valid email address"
    }

    const passwordRegex = /^(?=.*[A-Z])(?=.*[!@#$%^&*])/
    if (
      !formData.password ||
      formData.password.length < 8 ||
      formData.password.length > 16 ||
      !passwordRegex.test(formData.password)
    ) {
      newErrors.password =
        "Password must be 8-16 characters with at least one uppercase letter and one special character"
    }

    if (formData.address && formData.address.length > 400) {
      newErrors.address = "Address must not exceed 400 characters"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!validateForm()) return

    setLoading(true)
    try {
      await axios.post("/api/admin/users", formData)
      onSuccess()
    } catch (error) {
      setErrors({
        submit: error.response?.data?.error || "Failed to create user",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="modal-overlay">
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title">Add New User</h2>
          <button onClick={onClose} className="close-btn">
            &times;
          </button>
        </div>

        {errors.submit && <div className="error">{errors.submit}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Name *</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, name: e.target.value }))
              }
              placeholder="Full name (20-60 characters)"
            />
            {errors.name && <div className="error-message">{errors.name}</div>}
          </div>

          <div className="form-group">
            <label>Email *</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, email: e.target.value }))
              }
              placeholder="Email address"
            />
            {errors.email && (
              <div className="error-message">{errors.email}</div>
            )}
          </div>

          <div className="form-group">
            <label>Password *</label>
            <input
              type="password"
              value={formData.password}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, password: e.target.value }))
              }
              placeholder="8-16 chars, 1 uppercase, 1 special character"
            />
            {errors.password && (
              <div className="error-message">{errors.password}</div>
            )}
          </div>

          <div className="form-group">
            <label>Role *</label>
            <select
              value={formData.role}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, role: e.target.value }))
              }
            >
              <option value="user">Normal User</option>
              <option value="admin">Admin</option>
              <option value="owner">Store Owner</option>
            </select>
          </div>

          <div className="form-group">
            <label>Address</label>
            <textarea
              value={formData.address}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, address: e.target.value }))
              }
              placeholder="Address (optional, max 400 characters)"
              rows="3"
            />
            {errors.address && (
              <div className="error-message">{errors.address}</div>
            )}
          </div>

          <div className="flex gap-1">
            <button
              type="button"
              onClick={onClose}
              className="btn btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary"
            >
              {loading ? "Creating..." : "Create User"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default UserManagement
