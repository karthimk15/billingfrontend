import { useState } from "react";
import UserCreation from "../components/UserCreation";
import AddBill from "../components/AddBill";
import BillHistory from "../components/BillHistory";

function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("user");

  const renderTab = () => {
    switch (activeTab) {
      case "user":
        return <UserCreation />;
      case "addBill":
        return <AddBill />;
      case "history":
        return <BillHistory />;
      default:
        return <UserCreation />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <h1 className="text-3xl font-bold mb-6">Welcome, Admin</h1>

      <div className="flex space-x-4 mb-8">
        <button
          onClick={() => setActiveTab("user")}
          className={`p-2 rounded ${
            activeTab === "user" ? "bg-blue-500 text-white" : "bg-gray-200"
          }`}
        >
          User Creation
        </button>

        <button
          onClick={() => setActiveTab("addBill")}
          className={`p-2 rounded ${
            activeTab === "addBill" ? "bg-blue-500 text-white" : "bg-gray-200"
          }`}
        >
          Add Bill
        </button>

        <button
          onClick={() => setActiveTab("history")}
          className={`p-2 rounded ${
            activeTab === "history" ? "bg-blue-500 text-white" : "bg-gray-200"
          }`}
        >
          Bill History
        </button>
      </div>

      <div className="bg-white p-6 rounded shadow-md">{renderTab()}</div>
    </div>
  );
}

export default AdminDashboard;
