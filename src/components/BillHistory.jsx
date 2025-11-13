import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axiosConfig";
import { logout } from "../utils/auth";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import "../components/BillHistory.css";

function BillingHistory({ onLogout }) {
  const navigate = useNavigate();
  const [bills, setBills] = useState([]);
  const [editBillId, setEditBillId] = useState(null);
  const [editFormData, setEditFormData] = useState({});
  const [filters, setFilters] = useState({
    phone_number: "",
    startDate: "",
    endDate: "",
  });

  useEffect(() => {
    fetchBills();
  }, []);

  const fetchBills = async () => {
    try {
      const res = await api.get("/all-bills");
      const sortedBills = res.data.sort((a, b) => b.id - a.id);
      setBills(sortedBills);
     
    } catch (err) {
      console.error("Error fetching bills:", err);
    }
  };

  const handleEditClick = (bill) => {
    setEditBillId(bill.id);
    setEditFormData({ ...bill });
  };

  const handleCancelClick = () => {
    setEditBillId(null);
  };

  const handleInputChange = (e) => {
    setEditFormData({
      ...editFormData,
      [e.target.name]: e.target.value,
    });
  };

  const handleUpdate = async (bill_id) => {
    try {
      // Format the update data to match backend expectations
      // Remove id and any other fields that shouldn't be sent
      const { id: _id, ...dataToUpdate } = editFormData;
      
      const updateData = {
        phone_number: dataToUpdate.phone_number,
        // Use username (as in AddBill), fallback to name if username doesn't exist
        username: dataToUpdate.username || dataToUpdate.name,
        date_of_purchase: dataToUpdate.date_of_purchase,
        items: dataToUpdate.items,
        rate: Number(dataToUpdate.rate) || 0,
        paid: typeof dataToUpdate.paid === "boolean" 
          ? dataToUpdate.paid 
          : dataToUpdate.paid === "true" || dataToUpdate.paid === true,
        status: dataToUpdate.status || "completed",
      };

      console.log("Updating bill with data:", updateData); // Debug log
      
      await api.put(`/update-bill/${bill_id}`, updateData);
      alert("Bill updated successfully!");
      setEditBillId(null);
      fetchBills();
    } catch (err) {
      console.error("Error updating bill:", err);
      console.error("Error response:", err.response?.data); // Debug log
      
      if (err.response?.data?.detail) {
        const errorDetail = Array.isArray(err.response.data.detail)
          ? err.response.data.detail.map(e => `${e.loc?.join('.')}: ${e.msg}`).join(', ')
          : JSON.stringify(err.response.data.detail);
        alert(`Failed to update bill: ${errorDetail}`);
      } else {
        alert(`Failed to update bill: ${err.response?.statusText || err.message}`);
      }
    }
  };

  const handleDelete = async (bill_id) => {
    if (!window.confirm("Are you sure you want to delete this bill?")) return;
    try {
      await api.delete(`/delete-bill/${bill_id}`);
      alert("Bill deleted successfully!");
      fetchBills();
    } catch (err) {
      console.error("Error deleting bill:", err);
      alert("Failed to delete bill!");
    }
  };

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value,
    });
  };

  const filteredBills = bills.filter((bill) => {
    const matchPhone = bill.phone_number
      .toString()
      .includes(filters.phone_number);
    const matchDate =
      (!filters.startDate ||
        new Date(bill.date_of_purchase) >= new Date(filters.startDate)) &&
      (!filters.endDate ||
        new Date(bill.date_of_purchase) <= new Date(filters.endDate));
    return matchPhone && matchDate;
  });

  const totalRate = filteredBills.reduce(
    (sum, b) => sum + Number(b.rate || 0),
    0
  );

  const exportToExcel = () => {
    const ws = XLSX.utils.json_to_sheet(filteredBills);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Billing History");
    const wbout = XLSX.write(wb, { type: "array", bookType: "xlsx" });
    saveAs(
      new Blob([wbout], { type: "application/octet-stream" }),
      "BillingHistory.xlsx"
    );
  };

  const handleLogout = () => {
    logout();
    if (onLogout) onLogout();
    navigate("/");
  };

  return (
    <div className="billing-container">
      <div className="header">
        <h2>Billing History</h2>
        <button className="logout-btn" onClick={handleLogout}>
          Logout
        </button>
      </div>

      <div className="filters">
        <input
          type="text"
          name="phone_number"
          placeholder="Search by Phone Number"
          value={filters.phone_number}
          onChange={handleFilterChange}
        />
        <input
          type="date"
          name="startDate"
          value={filters.startDate}
          onChange={handleFilterChange}
        />
        <input
          type="date"
          name="endDate"
          value={filters.endDate}
          onChange={handleFilterChange}
        />
        <button className="export-btn" onClick={exportToExcel}>
          Export to Excel
        </button>
      </div>

      <table className="billing-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Phone</th>
            <th>Name</th>
            <th>Date</th>
            <th>Items</th>
            <th>Rate</th>
            <th>Status</th>
            <th>Paid</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {filteredBills.map((bill) => (
            <tr
              key={bill.id}
              className={editBillId === bill.id ? "editing-row" : ""}
            >
              <td>{bill.id}</td>
              {editBillId === bill.id ? (
                <>
                  <td>
                    <input
                      name="phone_number"
                      value={editFormData.phone_number || ""}
                      onChange={handleInputChange}
                    />
                  </td>
                  <td>
                    <input
                      name="name"
                      value={editFormData.name || ""}
                      onChange={handleInputChange}
                    />
                  </td>
                  <td>
                    <input
                      type="date"
                      name="date_of_purchase"
                      value={editFormData.date_of_purchase || ""}
                      onChange={handleInputChange}
                    />
                  </td>
                  <td>
                    <input
                      name="items"
                      value={editFormData.items || ""}
                      onChange={handleInputChange}
                    />
                  </td>
                  <td>
                    <input
                      name="rate"
                      type="number"
                      value={editFormData.rate || ""}
                      onChange={handleInputChange}
                    />
                  </td>
                  <td>
                    <input
                      name="status"
                      value={editFormData.status || ""}
                      onChange={handleInputChange}
                    />
                  </td>
                  <td>
                    <select
                      name="paid"
                      value={editFormData.paid ? "true" : "false"}
                      onChange={(e) =>
                        setEditFormData({
                          ...editFormData,
                          paid: e.target.value === "true",
                        })
                      }
                    >
                      <option value="true">True</option>
                      <option value="false">False</option>
                    </select>
                  </td>
                  <td>
                    <button
                      className="update-btn"
                      onClick={() => handleUpdate(bill.id)}
                    >
                      Save
                    </button>
                    <button className="cancel-btn" onClick={handleCancelClick}>
                      Cancel
                    </button>
                  </td>
                </>
              ) : (
                <>
                  <td>{bill.phone_number}</td>
                  <td>{bill.name}</td>
                  <td>{bill.date_of_purchase}</td>
                  <td>{bill.items}</td>
                  <td>{bill.rate}</td>
                  <td>{bill.status}</td>
                  <td>{bill.paid ? "Yes" : "No"}</td>
                  <td>
                    <button
                      className="edit-btn"
                      onClick={() => handleEditClick(bill)}
                    >
                      Edit
                    </button>
                    <button
                      className="delete-btn"
                      onClick={() => handleDelete(bill.id)}
                    >
                      Delete
                    </button>
                  </td>
                </>
              )}
            </tr>
          ))}
        </tbody>
      </table>

      <div className="total-rate">
        <strong>Total Rate: ₹{totalRate}</strong>
      </div>
    </div>
  );
}

export default BillingHistory;
