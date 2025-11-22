import React from "react"
import { Link } from "react-router-dom"
import { useAuth } from "../contexts/AuthContext"

const Header = () => {
  const { user, logout } = useAuth()

  const handleLogout = () => {
    logout()
  }

  const getNavLinks = () => {
    if (!user) return null

    switch (user.role) {
      case "admin":
        return (
          <ul className="nav-links">
            <li>
              <Link to="/admin">Dashboard</Link>
            </li>
            <li>
              <Link to="/admin/users">Users</Link>
            </li>
            <li>
              <Link to="/admin/stores">Stores</Link>
            </li>
          </ul>
        )
      case "user":
        return (
          <ul className="nav-links">
            <li>
              <Link to="/user">Stores</Link>
            </li>
            <li>
              <Link to="/user/my-ratings">My Ratings</Link>
            </li>
            <li>
              <Link to="/user/profile">Profile</Link>
            </li>
          </ul>
        )
      case "owner":
        return (
          <ul className="nav-links">
            <li>
              <Link to="/owner">Dashboard</Link>
            </li>
            <li>
              <Link to="/owner/ratings">Ratings</Link>
            </li>
            <li>
              <Link to="/owner/profile">Profile</Link>
            </li>
          </ul>
        )
      default:
        return null
    }
  }

  return (
    <header className="header">
      <div className="container">
        <div className="header-content">
          <div className="logo">
            <Link to="/" style={{ color: "white", textDecoration: "none" }}>
              Store Rating App
            </Link>
          </div>

          {getNavLinks()}

          {user ? (
            <div className="user-info">
              <span>Welcome, {user.name}</span>
              <button onClick={handleLogout} className="logout-btn">
                Logout
              </button>
            </div>
          ) : (
            <div className="user-info">
              <Link
                to="/login"
                style={{ color: "white", textDecoration: "none" }}
              >
                Login
              </Link>
              <Link
                to="/signup"
                style={{ color: "white", textDecoration: "none" }}
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

export default Header
