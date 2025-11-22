import React from "react"
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom"
import { AuthProvider, useAuth } from "./contexts/AuthContext"
import Header from "./components/Header"
import Login from "./components/Auth/Login"
import Signup from "./components/Auth/Signup"
import AdminDashboard from "./components/Admin/AdminDashboard"
import UserDashboard from "./components/User/UserDashboard"
import OwnerDashboard from "./components/Owner/OwnerDashboard"
import ProtectedRoute from "./components/ProtectedRoute"

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Header />
          <main className="main-content">
            <div className="container">
              <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route
                  path="/admin/*"
                  element={
                    <ProtectedRoute allowedRoles={["admin"]}>
                      <AdminDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/user/*"
                  element={
                    <ProtectedRoute allowedRoles={["user"]}>
                      <UserDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/owner/*"
                  element={
                    <ProtectedRoute allowedRoles={["owner"]}>
                      <OwnerDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route path="/" element={<DefaultRoute />} />
              </Routes>
            </div>
          </main>
        </div>
      </Router>
    </AuthProvider>
  )
}

function DefaultRoute() {
  const { user } = useAuth()

  if (!user) {
    return <Navigate to="/login" replace />
  }

  switch (user.role) {
    case "admin":
      return <Navigate to="/admin" replace />
    case "user":
      return <Navigate to="/user" replace />
    case "owner":
      return <Navigate to="/owner" replace />
    default:
      return <Navigate to="/login" replace />
  }
}

export default App
