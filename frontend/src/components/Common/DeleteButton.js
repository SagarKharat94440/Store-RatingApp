import React from "react"

const DeleteButton = ({ onDelete, itemName, itemType = "item" }) => {
  const handleClick = () => {
    onDelete()
  }

  return (
    <button
      onClick={handleClick}
      className="btn btn-danger"
      style={{ padding: "0.5rem 1rem", fontSize: "0.875rem" }}
      title={`Delete ${itemType}: ${itemName}`}
    >
      Delete
    </button>
  )
}

export default DeleteButton
