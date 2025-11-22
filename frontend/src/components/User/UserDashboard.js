import React from "react"
import { Routes, Route } from "react-router-dom"
import StoreList from "./StoreList"
import MyRatings from "./MyRatings"
import UpdatePassword from "../Common/UpdatePassword"

const UserDashboard = () => {
  return (
    <div className="dashboard">
      <Routes>
        <Route path="/" element={<StoreList />} />
        <Route path="/my-ratings" element={<MyRatings />} />
        <Route path="/profile" element={<UpdatePassword />} />
      </Routes>
    </div>
  )
}

export default UserDashboard
