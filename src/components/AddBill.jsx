import { useState, useEffect } from "react";
import api from "../api/axiosConfig";

function AddBill() {
  const [users, setUsers] = useState([]);
  const [bills, setBills] = useState([]);
  const [itemSuggestions, setItemSuggestions] = useState([]);
  const [filteredPhones, setFilteredPhones] = useState([]);

  const [form, setForm] = useState({
    phone_number: "",
    username: "",
    date_of_purchase: new Date().toISOString().split("T")[0],
    items: "",
    price: "",
    quantity: "",
    rate: "",
    paid: "paid",
    status: "completed",
  });

  // Fetch all users & bills
  useEffect(() => {
    const fetchData = async () => {
      const userRes = await api.get("/all-users");
      setUsers(userRes.data);

      const billRes = await api.get("/all-bills");
      setBills(billRes.data);
    };
    fetchData();
  }, []);

  // Handle phone number input & auto-suggest
  const handlePhoneInput = (value) => {
    setForm({ ...form, phone_number: value });

    if (value) {
      const suggestions = users.filter((u) =>
        u.phone_number.toLowerCase().includes(value.toLowerCase())
      );
      setFilteredPhones(suggestions);
    } else {
      setFilteredPhones([]);
    }
  };

  // When phone number is selected, autofill username
  const handlePhoneSelect = (phone) => {
    const selectedUser = users.find((u) => u.phone_number === phone);
    if (selectedUser) {
      setForm({
        ...form,
        phone_number: selectedUser.phone_number,
        username: selectedUser.username,
      });
      setFilteredPhones([]);
    }
  };

  // Suggest items from previous bills
  const handleItemInput = (value) => {
    setForm({ ...form, items: value });
    if (value.length > 0) {
      const suggestions = bills
        .map((b) => b.items)
        .filter(
          (item, index, self) =>
            item && item.toLowerCase().includes(value.toLowerCase()) &&
            self.indexOf(item) === index
        );
      setItemSuggestions(suggestions);
    } else {
      setItemSuggestions([]);
    }
  };

  // Auto calculate rate (price × quantity)
  useEffect(() => {
    const { price, quantity } = form;
    if (price && quantity) {
      const rate = parseFloat(price) * parseFloat(quantity);
      setForm((prev) => ({ ...prev, rate }));
    }
  }, [form.price, form.quantity]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post("/add-bill", {
        phone_number: form.phone_number,
        username: form.username,
        date_of_purchase: form.date_of_purchase,
        items: form.items,
        rate: Number(form.rate),
        paid: form.paid === "paid",
        status: form.status,
      });
      alert("✅ Bill added successfully!");

      // Reset
      setForm({
        phone_number: "",
        username: "",
        date_of_purchase: new Date().toISOString().split("T")[0],
        items: "",
        price: "",
        quantity: "",
        rate: "",
        paid: "paid",
        status: "completed",
      });
    } catch (err) {
      console.error(err);
      alert("❌ Error adding bill. Check console for details.");
    }
  };

  return (
    <div>
      <h2 className="text-xl font-bold mb-4">Add Bill</h2>

      <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
        {/* Phone Number Suggestion */}
        <div className="relative">
          <input
            type="text"
            placeholder="Phone Number *"
            value={form.phone_number}
            onChange={(e) => handlePhoneInput(e.target.value)}
            className="border p-2 rounded w-full"
            required
          />
          {filteredPhones.length > 0 && (
            <ul className="absolute bg-white border rounded w-full mt-1 max-h-40 overflow-y-auto z-10">
              {filteredPhones.map((u) => (
                <li
                  key={u.id}
                  onClick={() => handlePhoneSelect(u.phone_number)}
                  className="p-2 hover:bg-gray-100 cursor-pointer"
                >
                  {u.phone_number} — {u.username}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Username (auto-filled, uneditable) */}
        <input
          type="text"
          placeholder="Username"
          value={form.username}
          readOnly
          className="border p-2 rounded bg-gray-100"
        />

        {/* Date Picker */}
        <input
          type="date"
          value={form.date_of_purchase}
          onChange={(e) =>
            setForm({ ...form, date_of_purchase: e.target.value })
          }
          className="border p-2 rounded"
        />

        {/* Item Suggestions */}
        <div className="relative">
          <input
            type="text"
            placeholder="Items *"
            value={form.items}
            onChange={(e) => handleItemInput(e.target.value)}
            className="border p-2 rounded w-full"
            required
          />
          {itemSuggestions.length > 0 && (
            <ul className="absolute bg-white border rounded w-full mt-1 max-h-40 overflow-y-auto z-10">
              {itemSuggestions.map((item, idx) => (
                <li
                  key={idx}
                  onClick={() => {
                    setForm({ ...form, items: item });
                    setItemSuggestions([]);
                  }}
                  className="p-2 hover:bg-gray-100 cursor-pointer"
                >
                  {item}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Price */}
        <input
          type="number"
          placeholder="Price"
          value={form.price}
          onChange={(e) => setForm({ ...form, price: e.target.value })}
          className="border p-2 rounded"
        />

        {/* Quantity */}
        <input
          type="number"
          placeholder="Quantity"
          value={form.quantity}
          onChange={(e) => setForm({ ...form, quantity: e.target.value })}
          className="border p-2 rounded"
        />

        {/* Rate (auto or manual) */}
        <input
          type="number"
          placeholder="Rate *"
          value={form.rate}
          onChange={(e) => setForm({ ...form, rate: e.target.value })}
          className="border p-2 rounded"
          required
        />

        {/* Status dropdown */}
        <select
          value={form.status}
          onChange={(e) => setForm({ ...form, status: e.target.value })}
          className="border p-2 rounded"
        >
          <option value="processing">Processing</option>
          <option value="completed">Completed ✅</option>
          <option value="pending">Pending ⏳</option>
        </select>

        {/* Paid dropdown */}
        <select
          value={form.paid}
          onChange={(e) => setForm({ ...form, paid: e.target.value })}
          className="border p-2 rounded"
        >
          <option value="paid">Paid ✅</option>
          <option value="unpaid">Unpaid ❌</option>
        </select>

        {/* Submit */}
        <button
          type="submit"
          className="col-span-2 bg-green-500 text-white p-2 rounded hover:bg-green-600"
        >
          Add Bill
        </button>
      </form>
    </div>
  );
}

export default AddBill;
