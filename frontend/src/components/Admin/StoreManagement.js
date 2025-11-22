import React, { useState, useEffect } from "react"
import axios from "axios"
import FilterBar from "../Common/FilterBar"
import StoreTable from "./StoreTable"

const StoreManagement = () => {
  const [stores, setStores] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [filters, setFilters] = useState({
    name: "",
    email: "",
    address: "",
    sort: "created_at",
    order: "desc",
  })
  const [showAddStore, setShowAddStore] = useState(false)

  useEffect(() => {
    fetchStores()
  }, [filters])

  const fetchStores = async () => {
    try {
      const params = new URLSearchParams()
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.append(key, value)
      })

      const response = await axios.get(`/api/admin/stores?${params}`)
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

  const handleDeleteStore = async (storeId, storeName) => {
    if (
      !window.confirm(
        `Are you sure you want to delete store "${storeName}"?\n\nThis will also delete:\n- All ratings for this store\n\nThis action cannot be undone.`
      )
    ) {
      return
    }

    try {
      await axios.delete(`/api/admin/stores/${storeId}`)
      setError("")
      fetchStores() // Refresh the list
    } catch (error) {
      if (error.response?.status === 404) {
        setError("Store not found. The list will be refreshed.")
        fetchStores() // Refresh to sync with database
      } else {
        setError(
          error.response?.data?.error || "Failed to delete store"
        )
      }
    }
  }

  if (loading) return <div className="loading">Loading stores...</div>

  return (
    <div>
      <div className="flex-between mb-2">
        <h1>Store Management</h1>
        <button
          onClick={() => setShowAddStore(true)}
          className="btn btn-primary"
        >
          Add New Store
        </button>
      </div>

      {error && <div className="error">{error}</div>}

      <div className="table-container">
        <div className="table-header">
          <h2>All Stores</h2>
        </div>

        <div style={{ padding: "1rem" }}>
          <FilterBar
            filters={filters}
            onFilterChange={handleFilterChange}
            showRoleFilter={false}
          />

          <StoreTable
            stores={stores}
            filters={filters}
            onSort={handleSort}
            onDelete={handleDeleteStore}
          />
        </div>
      </div>

      {showAddStore && (
        <AddStoreModal
          onClose={() => setShowAddStore(false)}
          onSuccess={() => {
            setShowAddStore(false)
            fetchStores()
          }}
        />
      )}
    </div>
  )
}

const AddStoreModal = ({ onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    address: "",
    owner_id: "",
  })
  const [owners, setOwners] = useState([])
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchOwners()
  }, [])

  const fetchOwners = async () => {
    try {
      const response = await axios.get("/api/admin/users?role=owner")
      setOwners(response.data)
    } catch (error) {
      console.error("Failed to load owners:", error)
    }
  }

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
      const submitData = { ...formData }
      // Remove owner_id if it's empty or not a valid number
      if (!submitData.owner_id || submitData.owner_id === "") {
        delete submitData.owner_id
      } else {
        // Convert to integer if it's a string number
        submitData.owner_id = parseInt(submitData.owner_id, 10)
      }

      await axios.post("/api/admin/stores", submitData)
      onSuccess()
    } catch (error) {
      setErrors({
        submit: error.response?.data?.error || "Failed to create store",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="modal-overlay">
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title">Add New Store</h2>
          <button onClick={onClose} className="close-btn">
            &times;
          </button>
        </div>

        {errors.submit && <div className="error">{errors.submit}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Store Name *</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, name: e.target.value }))
              }
              placeholder="Store name (20-60 characters)"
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
              placeholder="Store email address"
            />
            {errors.email && (
              <div className="error-message">{errors.email}</div>
            )}
          </div>

          <div className="form-group">
            <label>Owner (Optional)</label>
            <select
              value={formData.owner_id}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, owner_id: e.target.value }))
              }
            >
              <option value="">Select an owner (optional)</option>
              {owners.map((owner) => (
                <option key={owner.id} value={owner.id}>
                  {owner.name} ({owner.email})
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Address</label>
            <textarea
              value={formData.address}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, address: e.target.value }))
              }
              placeholder="Store address (optional, max 400 characters)"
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
              {loading ? "Creating..." : "Create Store"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default StoreManagement
