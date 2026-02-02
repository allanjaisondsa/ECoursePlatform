import axios from "axios";
import { useEffect, useState } from "react";
import { useUserContext } from "../usercontext";
import { useNavigate } from "react-router-dom";

const API = import.meta.env.VITE_API_URL;

export default function Profile() {
    const { state } = useUserContext();
    const [user, setUser] = useState(null);
    const [username, setUsername] = useState("");
    const [preview, setPreview] = useState(null);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    // redirect if not logged in
    useEffect(() => {
        if (!state.userId) {
            navigate("/");
        }
    }, [state.userId, navigate]);

    // fetch profile
    useEffect(() => {
        if (!state.userId) return;

        axios
            .get(`/api/profile`, { withCredentials: true })
            .then((res) => {
                setUser(res.data.user);
                setUsername(res.data.user.username);
            });
    }, [state.userId]);

    // update username
    function saveUsername() {
        setLoading(true);

        axios
            .put(
                `/api/profile/username`,
                { username },
                { withCredentials: true }
            )
            .then(() => {
                navigate("/"); // ✅ redirect after success
            })
            .finally(() => setLoading(false));
    }


    // update pfp
    function uploadPfp(file) {
        const fd = new FormData();
        fd.append("pfp", file);

        setPreview(URL.createObjectURL(file));

        axios
            .put(`/api/profile/pfp`, fd, {
                withCredentials: true,
            })
            .then((res) => {
                setUser((prev) => ({ ...prev, pfp: res.data.pfp }));
                navigate("/"); // ✅ redirect after success
            });
    }


    if (!user) return <p>Loading profile...</p>;

    return (
        <div className="min-h-dvh flex justify-center items-start bg-gray-100 pt-20">
            <div className="bg-white p-6 rounded-xl shadow-md w-full max-w-md space-y-4">

                <h2 className="text-xl font-semibold text-center">
                    My Profile
                </h2>

                {/* PROFILE IMAGE */}
                <div className="flex flex-col items-center gap-2">
                    <img
                        src={
                            preview
                                ? preview
                                : user.pfp
                                    ? `${user.pfp}`
                                    : "/avatar.png"
                        }
                        className="w-28 h-28 rounded-full object-cover border"
                    />

                    <label className="text-sm text-blue-600 cursor-pointer">
                        Change Photo
                        <input
                            type="file"
                            hidden
                            accept="image/*"
                            onChange={(e) => uploadPfp(e.target.files[0])}
                        />
                    </label>
                </div>

                {/* USERNAME */}
                <div>
                    <label className="text-sm">Username</label>
                    <input
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        className="w-full border p-2 rounded mt-1"
                    />
                </div>

                {/* EMAIL */}
                <div>
                    <label className="text-sm">Email</label>
                    <input
                        value={user.email}
                        disabled
                        className="w-full border p-2 rounded mt-1 bg-gray-100"
                    />
                </div>

                <button
                    onClick={saveUsername}
                    disabled={loading}
                    className="w-full bg-blue-600 text-white py-2 rounded-lg"
                >
                    {loading ? "Saving..." : "Save Changes"}
                </button>
            </div>
        </div>
    );
}
