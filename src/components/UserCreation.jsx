import { useState, useEffect } from "react";
import api from "../api/axiosConfig";

function UserCreation() {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({ username: "", phone_number: "", password: "" });

  const fetchUsers = async () => {
    const res = await api.get("/all-users");
    const sortedUsers = res.data.sort((a, b) => b.id - a.id);
    setUsers(sortedUsers);
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await api.post("/UserCreation", form);
    setForm({ username: "", phone_number: "", password: "" });
    fetchUsers();
  };

  return (
    <div>
      <h2 className="text-xl font-bold mb-4">Create New User</h2>
      <form onSubmit={handleSubmit} className="flex gap-2 mb-4">
        <input
          type="text"
          placeholder="Username"
          value={form.username}
          onChange={(e) => setForm({ ...form, username: e.target.value })}
          className="border p-2 rounded"
        />
        <input
          type="text"
          placeholder="Phone Number"
          value={form.phone_number}
          onChange={(e) => setForm({ ...form, phone_number: e.target.value })}
          className="border p-2 rounded"
        />
        <input
          type="password"
          placeholder="Password"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          className="border p-2 rounded"
        />
        <button type="submit" className="bg-green-500 text-white px-4 py-2 rounded">
          Create
        </button>
      </form>

      <h3 className="text-lg font-semibold mb-2">All Users</h3>
      <table className="w-full border">
        <thead>
          <tr className="bg-gray-200">
            <th className="p-2 border">Username</th>
            <th className="p-2 border">Phone Number</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id}>
              <td className="border p-2">{u.username}</td>
              <td className="border p-2">{u.phone_number}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default UserCreation;
