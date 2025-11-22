import React from "react"
import SortableTableHeader from "../Common/SortableTableHeader"
import DeleteButton from "../Common/DeleteButton"

const UserTable = ({ users, filters, onSort, onDelete }) => {
  if (users.length === 0) {
    return (
      <div className="text-center" style={{ padding: "2rem" }}>
        No users found with current filters.
      </div>
    )
  }

  return (
    <table className="table">
      <thead>
        <tr>
          <SortableTableHeader
            label="Name"
            sortKey="name"
            currentSort={filters.sort}
            currentOrder={filters.order}
            onSort={onSort}
          />
          <SortableTableHeader
            label="Email"
            sortKey="email"
            currentSort={filters.sort}
            currentOrder={filters.order}
            onSort={onSort}
          />
          <th>Address</th>
          <SortableTableHeader
            label="Role"
            sortKey="role"
            currentSort={filters.sort}
            currentOrder={filters.order}
            onSort={onSort}
          />
          <th>Rating (Store Owners)</th>
          <SortableTableHeader
            label="Created"
            sortKey="created_at"
            currentSort={filters.sort}
            currentOrder={filters.order}
            onSort={onSort}
          />
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {users.map((user) => (
          <tr key={user.id}>
            <td>{user.name}</td>
            <td>{user.email}</td>
            <td>{user.address || "N/A"}</td>
            <td>
              <span className={`badge badge-${user.role}`}>
                {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
              </span>
            </td>
            <td>
              {user.role === "owner"
                ? user.average_rating
                  ? user.average_rating.toFixed(1)
                  : "No ratings"
                : "N/A"}
            </td>
            <td>{new Date(user.created_at).toLocaleDateString()}</td>
            <td>
              <DeleteButton
                onDelete={() => onDelete(user.id, user.name)}
                itemName={user.name}
                itemType="user"
              />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export default UserTable
