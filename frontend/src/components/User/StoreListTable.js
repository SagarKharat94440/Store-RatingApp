import React from "react"
import StarRating from "../Common/StarRating"

const StoreListTable = ({ stores, filters, onSort, onRate }) => {
  if (stores.length === 0) {
    return (
      <div className="text-center" style={{ padding: "2rem" }}>
        No stores found with current filters.
      </div>
    )
  }

  const handleSort = (column) => {
    onSort(column)
  }

  return (
    <table className="table">
      <thead>
        <tr>
          <th onClick={() => handleSort("name")} style={{ cursor: "pointer" }}>
            Store Name{" "}
            {filters.sort === "name" && (filters.order === "asc" ? "↑" : "↓")}
          </th>
          <th
            onClick={() => handleSort("address")}
            style={{ cursor: "pointer" }}
          >
            Address{" "}
            {filters.sort === "address" &&
              (filters.order === "asc" ? "↑" : "↓")}
          </th>
          <th
            onClick={() => handleSort("average_rating")}
            style={{ cursor: "pointer" }}
          >
            Overall Rating{" "}
            {filters.sort === "average_rating" &&
              (filters.order === "asc" ? "↑" : "↓")}
          </th>
          <th>Your Rating</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {stores.map((store) => (
          <tr key={store.id}>
            <td>{store.name}</td>
            <td>{store.address || "N/A"}</td>
            <td>
              {store.average_rating > 0 ? (
                <StarRating rating={store.average_rating} />
              ) : (
                "No ratings yet"
              )}
            </td>
            <td>
              {store.user_rating ? (
                <StarRating rating={store.user_rating} showNumeric={true} />
              ) : (
                "Not rated"
              )}
            </td>
            <td>
              <button
                onClick={() => onRate(store)}
                className={`btn ${
                  store.user_rating ? "btn-secondary" : "btn-primary"
                }`}
              >
                {store.user_rating ? "Update Rating" : "Rate Store"}
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export default StoreListTable
