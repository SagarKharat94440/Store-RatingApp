import React from "react"

const StarRating = ({ rating, showNumeric = true, size = "1.2rem" }) => {
  if (!rating || rating === 0) {
    return <span>No ratings</span>
  }

  return (
    <div className="rating">
      {[1, 2, 3, 4, 5].map((star) => (
        <span
          key={star}
          className={`star ${star <= Math.round(rating) ? "filled" : ""}`}
          style={{ fontSize: size }}
        >
          ★
        </span>
      ))}
      {showNumeric && (
        <span style={{ marginLeft: "0.5rem" }}>({rating.toFixed(1)})</span>
      )}
    </div>
  )
}

export default StarRating
