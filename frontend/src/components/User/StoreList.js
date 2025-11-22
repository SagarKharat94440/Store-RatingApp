import React, { useState, useEffect } from "react"
import axios from "axios"
import StoreListTable from "./StoreListTable"
import RatingModal from "./RatingModal"

const StoreList = () => {
  const [stores, setStores] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [filters, setFilters] = useState({
    name: "",
    address: "",
    sort: "name",
    order: "asc",
  })
  const [showRatingModal, setShowRatingModal] = useState(false)
  const [selectedStore, setSelectedStore] = useState(null)

  useEffect(() => {
    fetchStores()
  }, [filters])

  const fetchStores = async () => {
    try {
      const params = new URLSearchParams()
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.append(key, value)
      })

      const response = await axios.get(`/api/user/stores?${params}`)
      setStores(response.data)
    } catch (error) {
      setError("Failed to load stores")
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

  const handleRateStore = (store) => {
    setSelectedStore(store)
    setShowRatingModal(true)
  }

  const handleRatingSuccess = () => {
    setShowRatingModal(false)
    setSelectedStore(null)
    fetchStores() // Refresh to show updated rating
  }

  if (loading) return <div className="loading">Loading stores...</div>

  return (
    <div>
      <h1 className="dashboard-title">Available Stores</h1>

      {error && <div className="error">{error}</div>}

      <div className="table-container">
        <div className="table-header">
          <h2>Rate Stores</h2>
        </div>

        <div style={{ padding: "1rem" }}>
          <div className="table-controls">
            <input
              type="text"
              placeholder="Search by store name..."
              className="search-input"
              value={filters.name}
              onChange={(e) => handleFilterChange("name", e.target.value)}
            />
            <input
              type="text"
              placeholder="Search by address..."
              className="search-input"
              value={filters.address}
              onChange={(e) => handleFilterChange("address", e.target.value)}
            />
          </div>

          <StoreListTable
            stores={stores}
            filters={filters}
            onSort={handleSort}
            onRate={handleRateStore}
          />
        </div>
      </div>

      {showRatingModal && selectedStore && (
        <RatingModal
          store={selectedStore}
          onClose={() => {
            setShowRatingModal(false)
            setSelectedStore(null)
          }}
          onSuccess={handleRatingSuccess}
        />
      )}
    </div>
  )
}

export default StoreList
