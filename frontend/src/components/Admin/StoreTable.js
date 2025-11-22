import React from "react"
import SortableTableHeader from "../Common/SortableTableHeader"
import StarRating from "../Common/StarRating"
import DeleteButton from "../Common/DeleteButton"

const StoreTable = ({ stores, filters, onSort, onDelete }) => {
  if (stores.length === 0) {
    return (
      <div className="text-center" style={{ padding: "2rem" }}>
        No stores found with current filters.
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
            label="Rating"
            sortKey="average_rating"
            currentSort={filters.sort}
            currentOrder={filters.order}
            onSort={onSort}
          />
          <th>Total Ratings</th>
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
        {stores.map((store) => (
          <tr key={store.id}>
            <td>{store.name}</td>
            <td>{store.email}</td>
            <td>{store.address || "N/A"}</td>
            <td>
              <StarRating rating={store.average_rating} />
            </td>
            <td>{store.total_ratings}</td>
            <td>{new Date(store.created_at).toLocaleDateString()}</td>
            <td>
              <DeleteButton
                onDelete={() => onDelete(store.id, store.name)}
                itemName={store.name}
                itemType="store"
              />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export default StoreTable
