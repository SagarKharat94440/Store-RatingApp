import React from "react"

const SortableTableHeader = ({ label, sortKey, currentSort, currentOrder, onSort }) => {
  const handleClick = () => {
    onSort(sortKey)
  }

  return (
    <th onClick={handleClick} style={{ cursor: "pointer" }}>
      {label}{" "}
      {currentSort === sortKey && (currentOrder === "asc" ? "↑" : "↓")}
    </th>
  )
}

export default SortableTableHeader
