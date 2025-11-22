import React, { useState } from "react"
import axios from "axios"

const RatingModal = ({ store, onClose, onSuccess }) => {
  const [rating, setRating] = useState(store.user_rating || 0)
  const [hoveredRating, setHoveredRating] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (rating === 0) {
      setError("Please select a rating")
      return
    }

    setLoading(true)
    setError("")

    try {
      if (store.user_rating) {
        await axios.patch(`/api/user/ratings/${store.id}`, { rating })
      } else {
        await axios.post("/api/user/ratings", {
          store_id: store.id,
          rating,
        })
      }
      onSuccess()
    } catch (error) {
      setError(error.response?.data?.error || "Failed to submit rating")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="modal-overlay">
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title">
            {store.user_rating ? "Update Rating" : "Rate Store"}: {store.name}
          </h2>
          <button onClick={onClose} className="close-btn">
            &times;
          </button>
        </div>

        {error && <div className="error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Your Rating</label>
            <div className="rating-input">
              {[1, 2, 3, 4, 5].map((star) => (
                <span
                  key={star}
                  className={`star interactive ${
                    star <= (hoveredRating || rating) ? "filled" : ""
                  }`}
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoveredRating(star)}
                  onMouseLeave={() => setHoveredRating(0)}
                >
                  ★
                </span>
              ))}
              <span style={{ marginLeft: "1rem" }}>
                {rating > 0
                  ? `${rating} star${rating !== 1 ? "s" : ""}`
                  : "Click to rate"}
              </span>
            </div>
          </div>

          <div className="form-group">
            <strong>Store Details:</strong>
            <p>
              <strong>Name:</strong> {store.name}
            </p>
            <p>
              <strong>Address:</strong> {store.address || "N/A"}
            </p>
            <p>
              <strong>Overall Rating:</strong>{" "}
              {store.average_rating > 0
                ? `${store.average_rating.toFixed(1)} stars`
                : "No ratings yet"}
            </p>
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
              disabled={loading || rating === 0}
              className="btn btn-primary"
            >
              {loading
                ? "Submitting..."
                : store.user_rating
                ? "Update Rating"
                : "Submit Rating"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default RatingModal
