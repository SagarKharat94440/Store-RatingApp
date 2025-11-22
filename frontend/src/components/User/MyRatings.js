import React, { useState, useEffect } from "react"
import axios from "axios"

const MyRatings = () => {
  const [ratings, setRatings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    fetchMyRatings()
  }, [])

  const fetchMyRatings = async () => {
    try {
      const response = await axios.get("/api/user/my-ratings")
      setRatings(response.data)
    } catch (error) {
      setError("Failed to load your ratings")
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <div className="loading">Loading your ratings...</div>

  return (
    <div>
      <h1 className="dashboard-title">My Ratings</h1>

      {error && <div className="error">{error}</div>}

      <div className="table-container">
        <div className="table-header">
          <h2>Your Store Ratings</h2>
        </div>

        <div style={{ padding: "1rem" }}>
          {ratings.length > 0 ? (
            <table className="table">
              <thead>
                <tr>
                  <th>Store Name</th>
                  <th>Store Address</th>
                  <th>Your Rating</th>
                  <th>Rated On</th>
                  <th>Last Updated</th>
                </tr>
              </thead>
              <tbody>
                {ratings.map((rating) => (
                  <tr key={rating.id}>
                    <td>{rating.store_name}</td>
                    <td>{rating.store_address || "N/A"}</td>
                    <td>
                      <div className="rating">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <span
                            key={star}
                            className={`star ${
                              star <= rating.rating ? "filled" : ""
                            }`}
                          >
                            ★
                          </span>
                        ))}
                        <span style={{ marginLeft: "0.5rem" }}>
                          ({rating.rating})
                        </span>
                      </div>
                    </td>
                    <td>{new Date(rating.created_at).toLocaleDateString()}</td>
                    <td>
                      {rating.updated_at !== rating.created_at
                        ? new Date(rating.updated_at).toLocaleDateString()
                        : "Not updated"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="text-center" style={{ padding: "2rem" }}>
              <p>You haven't rated any stores yet.</p>
              <p>
                Go to the <a href="/user">Stores page</a> to start rating!
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default MyRatings
