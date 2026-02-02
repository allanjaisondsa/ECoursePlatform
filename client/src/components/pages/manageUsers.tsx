import axios from "axios";
import { useEffect, useState } from "react";

export default function ManageUsers() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function getUsers() {
      try {
        const result = await axios.get(
          `/api/admin/getusers`,
          { withCredentials: true }
        );

        if (result.data.msg === "Success") {
          setUsers(result.data.users);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    getUsers();
  }, []);

  async function updateRank(userId, rank) {
    try {
      await axios.post(
        `/api/admin/updaterank`,
        { userId, rank },
        { withCredentials: true }
      );

      alert("Rank updated");
    } catch (err) {
      alert("Failed to update rank");
    }
  }

  // 🔍 FILTER USERS
  const filteredUsers = users.filter(user =>
    user.email.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <div>Loading users...</div>;

  return (
    <div className="bg-white rounded-xl p-4 shadow-sm overflow-y-scroll">
      <h2 className="text-xl font-semibold mb-4">Manage Users</h2>

      {/* 🔍 SEARCH BAR */}
      <input
        type="text"
        placeholder="Search by email…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full mb-6 border rounded-lg p-2 focus:ring-2 focus:ring-blue-500"
      />

      {filteredUsers.length === 0 && (
        <p className="text-gray-500 text-sm text-center">
          No users found
        </p>
      )}

      <div className="flex flex-col gap-4">
        {filteredUsers.map((user) => (
          <div
            key={user.userId}
            className="border rounded-lg p-4 flex flex-col gap-3"
          >
            <p className="font-medium break-all">
              {user.email}
            </p>

            <select
              className="border p-2 rounded-lg"
              value={user.rank}
              onChange={(e) => {
                const newRank = Number(e.target.value);
                setUsers((prev) =>
                  prev.map((u) =>
                    u.userId === user.userId
                      ? { ...u, rank: newRank }
                      : u
                  )
                );
              }}
            >
              <option value={1}>User</option>
              <option value={10}>VIP</option>
            </select>

            <button
              type="button"
              onClick={() => updateRank(user.userId, user.rank)}
              className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg"
            >
              Update
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
