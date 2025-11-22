import React, { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import axios from "axios"

const OwnerDashboardHome = () => {
  const [dashboardData, setDashboardData] = useState({
    stores: [],
  })
  const [raters, setRaters] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    fetchDashboardData()
    fetchRaters()
  }, [])

  const fetchDashboardData = async () => {
    try {
      const response = await axios.get("/api/owner/dashboard")
      setDashboardData(response.data)
    } catch (error) {
      setError("Failed to load dashboard data")
    }
  }

  const fetchRaters = async () => {
    try {
      const response = await axios.get("/api/owner/raters")
      setRaters(response.data)
    } catch (error) {
      console.error("Failed to load raters:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <div className="loading">Loading dashboard...</div>

  return (
    <div>
      <h1 className="dashboard-title">Store Owner Dashboard</h1>

      {error && <div className="error">{error}</div>}

      {dashboardData.stores.length === 0 ? (
        <div className="table-container">
          <div className="table-header">
            <h2>No Stores Found</h2>
          </div>
          <div style={{ padding: "2rem", textAlign: "center" }}>
            <p>You don't have any stores assigned to your account yet.</p>
            <p>
              Please contact the administrator to assign stores to your account.
            </p>
          </div>
        </div>
      ) : (
        <>
          {/* Store Statistics */}
          <div className="stats-grid">
            {dashboardData.stores.map((store) => (
              <div key={store.store_id} className="stat-card">
                <h3>{store.store_name}</h3>
                <div className="stat-number">
                  {store.average_rating > 0
                    ? store.average_rating.toFixed(1)
                    : "0.0"}
                </div>
                <div className="stat-label">Average Rating</div>
                <div className="rating">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <span
                      key={star}
                      className={`star ${
                        star <= Math.round(store.average_rating) ? "filled" : ""
                      }`}
                    >
                      ★
                    </span>
                  ))}
                </div>
                <p className="mt-1">
                  <strong>Total Ratings:</strong> {store.total_ratings}
                </p>
                <p>
                  <strong>Email:</strong> {store.store_email}
                </p>
                <p>
                  <strong>Address:</strong> {store.store_address || "N/A"}
                </p>
              </div>
            ))}
          </div>

          {/* Recent Raters */}
          <div className="table-container">
            <div className="table-header">
              <h2>Recent Ratings</h2>
              <Link to="/owner/ratings" className="btn btn-primary">
                View All Ratings
              </Link>
            </div>

            <div style={{ padding: "1rem" }}>
              {raters.length > 0 ? (
                <table className="table">
                  <thead>
                    <tr>
                      <th>Customer Name</th>
                      <th>Email</th>
                      <th>Store</th>
                      <th>Rating</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {raters.slice(0, 5).map((rater) => (
                      <tr key={`${rater.id}-${rater.store_id}`}>
                        <td>{rater.name}</td>
                        <td>{rater.email}</td>
                        <td>{rater.store_name}</td>
                        <td>
                          <div className="rating">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <span
                                key={star}
                                className={`star ${
                                  star <= rater.rating ? "filled" : ""
                                }`}
                              >
                                ★
                              </span>
                            ))}
                            <span style={{ marginLeft: "0.5rem" }}>
                              ({rater.rating})
                            </span>
                          </div>
                        </td>
                        <td>
                          {new Date(rater.rating_updated).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="text-center" style={{ padding: "2rem" }}>
                  <p>No ratings received yet.</p>
                  <p>
                    Share your store details with customers to start receiving
                    ratings!
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="table-container">
            <div className="table-header">
              <h2>Quick Actions</h2>
            </div>
            <div style={{ padding: "2rem" }}>
              <div className="flex gap-2">
                <Link to="/owner/ratings" className="btn btn-primary">
                  View All Ratings
                </Link>
                <Link to="/owner/profile" className="btn btn-secondary">
                  Update Password
                </Link>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export default OwnerDashboardHome
