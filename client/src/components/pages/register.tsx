import api from "../../api";
import { useState } from "react";
import { useUserContext } from "../usercontext";

export default function Register() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phoneno, setPhoneno] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const { dispatch } = useUserContext();

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");

    if (!email || !password || !phoneno) {
      setError("All fields are required");
      return;
    }

    try {
      setLoading(true);
      const res = await api.post(
        `/api/auth/register`,
        { email, password, phoneno },
        { withCredentials: true }
      );

      if (res.data.msg === "Register Success") {
        const { userId, rank, allowaccess } = res.data.userinfo;
        dispatch({
          type: "SET_USERID_ROLE",
          payload: { userId, rank, allowaccess },
        });
      }
    } catch {
      setError("Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-dvh flex items-center justify-center bg-gray-100">
      <form
        onSubmit={handleRegister}
        className="bg-white w-full max-w-sm p-6 rounded-xl shadow-md space-y-4"
      >
        <h2 className="text-2xl font-semibold text-center">
          Create Account
        </h2>

        {error && (
          <p className="text-red-500 text-sm text-center">{error}</p>
        )}

        <div>
          <label className="text-sm">Email</label>
          <input
            type="email"
            placeholder="you@example.com"
            className="w-full border rounded p-2 mt-1 focus:ring-2 focus:ring-blue-500"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div>
          <label className="text-sm">Password</label>
          <input
            type="password"
            placeholder="••••••••"
            className="w-full border rounded p-2 mt-1 focus:ring-2 focus:ring-blue-500"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <div>
          <label className="text-sm">Phone Number</label>
          <input
            type="tel"
            placeholder="9876543210"
            className="w-full border rounded p-2 mt-1 focus:ring-2 focus:ring-blue-500"
            value={phoneno}
            onChange={(e) => setPhoneno(e.target.value)}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? "Registering..." : "Register"}
        </button>
      </form>
    </div>
  );
}
