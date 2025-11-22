import React from "react"

const FilterBar = ({ filters, onFilterChange, showRoleFilter = false }) => {
  return (
    <div className="table-controls">
      <input
        type="text"
        placeholder="Search by name..."
        className="search-input"
        value={filters.name}
        onChange={(e) => onFilterChange("name", e.target.value)}
      />
      <input
        type="text"
        placeholder="Search by email..."
        className="search-input"
        value={filters.email}
        onChange={(e) => onFilterChange("email", e.target.value)}
      />
      <input
        type="text"
        placeholder="Search by address..."
        className="search-input"
        value={filters.address}
        onChange={(e) => onFilterChange("address", e.target.value)}
      />
      {showRoleFilter && (
        <select
          className="filter-select"
          value={filters.role}
          onChange={(e) => onFilterChange("role", e.target.value)}
        >
          <option value="">All Roles</option>
          <option value="admin">Admin</option>
          <option value="user">User</option>
          <option value="owner">Store Owner</option>
        </select>
      )}
    </div>
  )
}

export default FilterBar
