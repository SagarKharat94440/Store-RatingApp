import React, { useState, useEffect } from "react"
import axios from "axios"

const RatingsList = () => {
  const [ratings, setRatings] = useState([])
  const [stores, setStores] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [filters, setFilters] = useState({
    store_id: "",
    sort: "updated_at",
    order: "desc",
  })

  useEffect(() => {
    fetchStores()
    fetchRatings()
  }, [])

  useEffect(() => {
    fetchRatings()
  }, [filters])

  const fetchStores = async () => {
    try {
      const response = await axios.get("/api/owner/stores")
      setStores(response.data)
    } catch (error) {
      console.error("Failed to load stores:", error)
    }
  }

  const fetchRatings = async () => {
    try {
      const params = new URLSearchParams()
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.append(key, value)
      })

      const response = await axios.get(`/api/owner/ratings?${params}`)
      setRatings(response.data)
    } catch (error) {
      setError("Failed to load ratings")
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

  if (loading) return <div className="loading">Loading ratings...</div>

  return (
    <div>
      <h1 className="dashboard-title">Store Ratings</h1>

      {error && <div className="error">{error}</div>}

      <div className="table-container">
        <div className="table-header">
          <h2>All Ratings for Your Stores</h2>
        </div>

        <div style={{ padding: "1rem" }}>
          <div className="table-controls">
            <select
              className="filter-select"
              value={filters.store_id}
              onChange={(e) => handleFilterChange("store_id", e.target.value)}
            >
              <option value="">All Stores</option>
              {stores.map((store) => (
                <option key={store.id} value={store.id}>
                  {store.name}
                </option>
              ))}
            </select>
          </div>

          {ratings.length > 0 ? (
            <table className="table">
              <thead>
                <tr>
                  <th>Customer Name</th>
                  <th>Customer Email</th>
                  <th>Store</th>
                  <th onClick={() => handleSort("rating")}>
                    Rating{" "}
                    {filters.sort === "rating" &&
                      (filters.order === "asc" ? "↑" : "↓")}
                  </th>
                  <th onClick={() => handleSort("created_at")}>
                    Rated On{" "}
                    {filters.sort === "created_at" &&
                      (filters.order === "asc" ? "↑" : "↓")}
                  </th>
                  <th onClick={() => handleSort("updated_at")}>
                    Last Updated{" "}
                    {filters.sort === "updated_at" &&
                      (filters.order === "asc" ? "↑" : "↓")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {ratings.map((rating) => (
                  <tr key={rating.id}>
                    <td>{rating.user_name}</td>
                    <td>{rating.user_email}</td>
                    <td>{rating.store_name}</td>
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
              {stores.length === 0 ? (
                <div>
                  <p>You don't have any stores assigned to your account yet.</p>
                  <p>
                    Please contact the administrator to assign stores to your
                    account.
                  </p>
                </div>
              ) : (
                <div>
                  <p>No ratings found for the selected criteria.</p>
                  <p>
                    Share your store details with customers to start receiving
                    ratings!
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Store Summary */}
      {stores.length > 0 && (
        <div className="table-container">
          <div className="table-header">
            <h2>Store Summary</h2>
          </div>

          <div style={{ padding: "1rem" }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Store Name</th>
                  <th>Address</th>
                  <th>Average Rating</th>
                  <th>Total Ratings</th>
                </tr>
              </thead>
              <tbody>
                {stores.map((store) => (
                  <tr key={store.id}>
                    <td>{store.name}</td>
                    <td>{store.address || "N/A"}</td>
                    <td>
                      <div className="rating">
                        {store.average_rating > 0 ? (
                          <>
                            {[1, 2, 3, 4, 5].map((star) => (
                              <span
                                key={star}
                                className={`star ${
                                  star <= Math.round(store.average_rating)
                                    ? "filled"
                                    : ""
                                }`}
                              >
                                ★
                              </span>
                            ))}
                            <span style={{ marginLeft: "0.5rem" }}>
                              ({store.average_rating.toFixed(1)})
                            </span>
                          </>
                        ) : (
                          "No ratings"
                        )}
                      </div>
                    </td>
                    <td>{store.total_ratings}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

export default RatingsList
