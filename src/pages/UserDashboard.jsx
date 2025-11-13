import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axiosConfig";
import { logout } from "../utils/auth";
import "../components/BillHistory.css";

function UserDashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("profile");
  const [profile, setProfile] = useState(null);
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({ username: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const fetchProfile = useCallback(async () => {
    setLoading(true);
    setError("");
    setSuccessMessage("");
    try {
      const res = await api.get("/my-profile");
      console.log("Profile data received:", res.data);
      setProfile(res.data);
      // Initialize edit form with current profile data
      setEditForm({
        username: res.data.username || "",
        password: "",
      });
    } catch (err) {
      console.error("Error fetching profile:", err);
      const errorMessage = err.response?.data?.detail 
        ? (typeof err.response.data.detail === "string" 
            ? err.response.data.detail 
            : JSON.stringify(err.response.data.detail))
        : err.response?.statusText || "Failed to load profile. Please try again.";
      setError(errorMessage);
      if (err.response?.status === 401 || err.response?.status === 403) {
        setTimeout(() => {
          logout();
          navigate("/");
        }, 2000);
      }
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  const fetchBills = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/my-bills");
      console.log("Bills data received:", res.data);
      const sortedBills = res.data.sort((a, b) => b.id - a.id);
      setBills(sortedBills || []);
    } catch (err) {
      console.error("Error fetching bills:", err);
      const errorMessage = err.response?.data?.detail 
        ? (typeof err.response.data.detail === "string" 
            ? err.response.data.detail 
            : JSON.stringify(err.response.data.detail))
        : err.response?.statusText || "Failed to load bills. Please try again.";
      setError(errorMessage);
      if (err.response?.status === 401 || err.response?.status === 403) {
        setTimeout(() => {
          logout();
          navigate("/");
        }, 2000);
      }
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    // Clear error when switching tabs
    setError("");
    setSuccessMessage("");
    
    if (activeTab === "profile") {
      fetchProfile();
    } else if (activeTab === "bills") {
      fetchBills();
    }
  }, [activeTab, fetchProfile, fetchBills]);

  const handleEditClick = () => {
    setIsEditing(true);
    setEditForm({
      username: profile?.username || "",
      password: "",
    });
    setError("");
    setSuccessMessage("");
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditForm({ username: "", password: "" });
    setError("");
    setSuccessMessage("");
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccessMessage("");

    // Validate form
    if (!profile?.phone_number) {
      setError("Profile data not loaded. Please refresh the page.");
      setLoading(false);
      return;
    }
    if (!editForm.username.trim()) {
      setError("Username is required");
      setLoading(false);
      return;
    }
    if (!editForm.password.trim()) {
      setError("Password is required");
      setLoading(false);
      return;
    }

    try {
      // Include phone_number from profile (required by backend, but not editable)
      // Send plain text password (backend will hash it)
      const updateData = {
        phone_number: profile.phone_number,
        username: editForm.username,
        password: editForm.password, // Plain text - backend will hash
      };
      console.log("Update profile request data:", { 
        phone_number: updateData.phone_number, 
        username: updateData.username, 
        password: "***" // Don't log actual password
      });
      
      const res = await api.put("/update-user", updateData);

      const oldUsername = profile?.username;
      const newUsername = editForm.username;
      const usernameChanged = oldUsername !== newUsername;
      
      let message = res.data?.message || "Profile updated successfully!";
      if (usernameChanged) {
        message += ` IMPORTANT: Your username has changed. Please use "${newUsername}" (not your phone number) to login next time.`;
      } else {
        message += " You can continue using your current username to login.";
      }
      
      setSuccessMessage(message);
      setIsEditing(false);
      // Refresh profile data
      await fetchProfile();
    } catch (err) {
      console.error("Error updating profile:", err);
      if (err.response?.data?.detail) {
        setError(
          Array.isArray(err.response.data.detail)
            ? err.response.data.detail.map((e) => `${e.loc?.join(".")}: ${e.msg}`).join(", ")
            : err.response.data.detail
        );
      } else {
        setError("Failed to update profile. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const totalAmount = bills.reduce((sum, bill) => sum + Number(bill.rate || 0), 0);
  const paidAmount = bills
    .filter((bill) => bill.paid)
    .reduce((sum, bill) => sum + Number(bill.rate || 0), 0);
  const pendingAmount = totalAmount - paidAmount;

  const renderTab = () => {
    if (activeTab === "profile") {
      return (
        <div className="profile-container">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold">My Profile</h2>
            {!isEditing && profile && (
              <button
                onClick={handleEditClick}
                className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
              >
                Edit Profile
              </button>
            )}
          </div>

          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
              <strong>Error:</strong> {error}
            </div>
          )}
          {successMessage && (
            <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
              {successMessage}
            </div>
          )}
          {loading && !isEditing ? (
            <div className="text-center py-8">Loading profile...</div>
          ) : isEditing ? (
            <div className="bg-white p-6 rounded-lg shadow-md max-w-md">
              <form onSubmit={handleUpdateProfile} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    value={profile?.phone_number || ""}
                    disabled
                    className="border w-full p-3 rounded bg-gray-100 text-gray-600"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Phone number cannot be changed
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Username *
                  </label>
                  <input
                    type="text"
                    value={editForm.username}
                    onChange={(e) =>
                      setEditForm({ ...editForm, username: e.target.value })
                    }
                    required
                    className="border w-full p-3 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter username"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    New Password *
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      value={editForm.password}
                      onChange={(e) =>
                        setEditForm({ ...editForm, password: e.target.value })
                      }
                      required
                      className="border w-full p-3 rounded pr-10 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Enter new password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? (
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-5 w-5"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
                          />
                        </svg>
                      ) : (
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-5 w-5"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                          />
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                          />
                        </svg>
                      )}
                    </button>
                  </div>
                </div>

                <div className="flex space-x-3 pt-4">
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 disabled:bg-gray-400 disabled:cursor-not-allowed"
                  >
                    {loading ? "Updating..." : "Update Profile"}
                  </button>
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    disabled={loading}
                    className="flex-1 bg-gray-300 text-gray-700 px-4 py-2 rounded hover:bg-gray-400 disabled:bg-gray-200 disabled:cursor-not-allowed"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          ) : profile ? (
            <div className="bg-white p-6 rounded-lg shadow-md max-w-md">
              <div className="space-y-4">
                <div className="flex justify-between items-center border-b pb-3">
                  <span className="font-semibold text-gray-700">Phone Number:</span>
                  <span className="text-gray-900">{profile.phone_number}</span>
                </div>
                <div className="flex justify-between items-center border-b pb-3">
                  <span className="font-semibold text-gray-700">Username:</span>
                  <span className="text-gray-900">{profile.username}</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">No profile data available</div>
          )}
        </div>
      );
    } else if (activeTab === "bills") {
      return (
        <div className="billing-container">
          <h2 className="text-2xl font-bold mb-6">My Bills</h2>
          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
              <strong>Error:</strong> {error}
            </div>
          )}
          {loading ? (
            <div className="text-center py-8">Loading bills...</div>
          ) : bills.length === 0 ? (
            <div className="text-center py-8 text-gray-500">No bills found</div>
          ) : (
            <>
              <div className="mb-6 grid grid-cols-3 gap-4">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <div className="text-sm text-gray-600">Total Amount</div>
                  <div className="text-2xl font-bold text-blue-700">₹{totalAmount}</div>
                </div>
                <div className="bg-green-50 p-4 rounded-lg">
                  <div className="text-sm text-gray-600">Paid</div>
                  <div className="text-2xl font-bold text-green-700">₹{paidAmount}</div>
                </div>
                <div className="bg-red-50 p-4 rounded-lg">
                  <div className="text-sm text-gray-600">Pending</div>
                  <div className="text-2xl font-bold text-red-700">₹{pendingAmount}</div>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="billing-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Items</th>
                      <th>Date</th>
                      <th>Rate</th>
                      <th>Status</th>
                      <th>Paid</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bills.map((bill) => (
                      <tr key={bill.id}>
                        <td>{bill.id}</td>
                        <td>{bill.items}</td>
                        <td>{bill.date_of_purchase}</td>
                        <td>₹{bill.rate}</td>
                        <td>
                          <span
                            className={`px-2 py-1 rounded text-sm ${
                              bill.status === "completed"
                                ? "bg-green-100 text-green-800"
                                : "bg-yellow-100 text-yellow-800"
                            }`}
                          >
                            {bill.status}
                          </span>
                        </td>
                        <td>
                          <span
                            className={`px-2 py-1 rounded text-sm ${
                              bill.paid
                                ? "bg-green-100 text-green-800"
                                : "bg-red-100 text-red-800"
                            }`}
                          >
                            {bill.paid ? "Yes" : "No"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      );
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Welcome, User!</h1>
        <button
          onClick={handleLogout}
          className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
        >
          Logout
        </button>
      </div>

      <div className="flex space-x-4 mb-8">
        <button
          onClick={() => setActiveTab("profile")}
          className={`px-6 py-2 rounded transition-colors ${
            activeTab === "profile"
              ? "bg-blue-500 text-white"
              : "bg-gray-200 hover:bg-gray-300"
          }`}
        >
          My Profile
        </button>

        <button
          onClick={() => setActiveTab("bills")}
          className={`px-6 py-2 rounded transition-colors ${
            activeTab === "bills"
              ? "bg-blue-500 text-white"
              : "bg-gray-200 hover:bg-gray-300"
          }`}
        >
          Individual Billing
        </button>
      </div>

      <div className="bg-white p-6 rounded shadow-md">{renderTab()}</div>
    </div>
  );
}

export default UserDashboard;
