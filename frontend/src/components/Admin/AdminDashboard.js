import React, { useState, useEffect } from "react"
import { Routes, Route, Link } from "react-router-dom"
import axios from "axios"
import UserManagement from "./UserManagement"
import StoreManagement from "./StoreManagement"
import UpdatePassword from "../Common/UpdatePassword"

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    total_users: 0,
    total_stores: 0,
    total_ratings: 0,
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const response = await axios.get("/api/admin/dashboard")
      setStats(response.data)
    } catch (error) {
      setError("Failed to load dashboard statistics")
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <div className="loading">Loading dashboard...</div>

  return (
    <div className="dashboard">
      <Routes>
        <Route
          path="/"
          element={<DashboardHome stats={stats} error={error} />}
        />
        <Route path="/users" element={<UserManagement />} />
        <Route path="/stores" element={<StoreManagement />} />
        <Route path="/profile" element={<UpdatePassword />} />
      </Routes>
    </div>
  )
}

const DashboardHome = ({ stats, error }) => {
  return (
    <>
      <h1 className="dashboard-title">Admin Dashboard</h1>

      {error && <div className="error">{error}</div>}

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-number">{stats.total_users}</div>
          <div className="stat-label">Total Users</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{stats.total_stores}</div>
          <div className="stat-label">Total Stores</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{stats.total_ratings}</div>
          <div className="stat-label">Total Ratings</div>
        </div>
      </div>

      <div className="table-container">
        <div className="table-header">
          <h2>Quick Actions</h2>
        </div>
        <div style={{ padding: "2rem" }}>
          <div className="flex gap-2">
            <Link to="/admin/users" className="btn btn-primary">
              Manage Users
            </Link>
            <Link to="/admin/stores" className="btn btn-primary">
              Manage Stores
            </Link>
            <Link to="/admin/profile" className="btn btn-secondary">
              Update Password
            </Link>
          </div>
        </div>
      </div>
    </>
  )
}

export default AdminDashboard
