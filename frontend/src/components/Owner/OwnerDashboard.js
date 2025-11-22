import React from "react"
import { Routes, Route } from "react-router-dom"
import OwnerDashboardHome from "./OwnerDashboardHome"
import RatingsList from "./RatingsList"
import UpdatePassword from "../Common/UpdatePassword"

const OwnerDashboard = () => {
  return (
    <div className="dashboard">
      <Routes>
        <Route path="/" element={<OwnerDashboardHome />} />
        <Route path="/ratings" element={<RatingsList />} />
        <Route path="/profile" element={<UpdatePassword />} />
      </Routes>
    </div>
  )
}

export default OwnerDashboard
