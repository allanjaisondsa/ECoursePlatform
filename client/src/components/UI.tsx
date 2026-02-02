import axios from "axios";
import { useState } from "react";
import { useUserContext } from "./usercontext";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faBars, faXmark } from '@fortawesome/free-solid-svg-icons'
import { useLocation, useNavigate } from "react-router-dom";


export function Header() {
    const { state } = useUserContext();
    const [showLogout, setShowLogout] = useState(false);
    const [showLeftpanel, setShowLeftPanel] = useState(false);

    return (
        <>
            <header className="fixed top-0 left-0 w-full h-14 bg-black/90 backdrop-blur flex items-center justify-between px-4 z-40 shadow">
                <FontAwesomeIcon
                    icon={faBars}
                    className="text-2xl text-white cursor-pointer hover:scale-110 transition"
                    onClick={() => setShowLeftPanel(true)}
                />

                <Avatar
                    avatarurl={state.pfp}
                    onClick={() => state.userId && setShowLogout(true)}
                />
            </header>

            {showLogout && <LogoutScreen onClose={() => setShowLogout(false)} />}
            {showLeftpanel && <LeftPanel onClose={() => setShowLeftPanel(false)} />}
        </>
    );
}


export function Avatar({ avatarurl, onClick, grow = false }) {

    return (
        <img
            src={avatarurl || "/avatar.png"}
            onClick={onClick}
            className={`
        rounded-full border-2 border-white object-cover cursor-pointer
        transition hover:scale-105
        ${grow ? "w-24 h-24" : "w-10 h-10"}
      `}
            alt="avatar"
        />
    );
}



export function LogoutScreen({ onClose }) {
    const [loading, setLoading] = useState(false);
    const { dispatch } = useUserContext();

    const handleLogout = async () => {
        try {
            setLoading(true);
            const res = await axios.get(
                `/api/auth/logout`,
                { withCredentials: true }
            );

            if (res.data.msg === "Success") {
                dispatch({
                    type: "SET_USERID_ROLE",
                    payload: { userId: null, rank: null },
                });
                onClose();
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60"
            onClick={onClose}
        >
            <div
                className="bg-white text-black rounded-2xl p-6 w-72 flex flex-col gap-4"
                onClick={(e) => e.stopPropagation()}
            >
                <h3 className="text-lg font-semibold text-center">
                    Logout?
                </h3>

                <p className="text-sm text-gray-600 text-center">
                    Are you sure you want to logout?
                </p>

                <button
                    disabled={loading}
                    onClick={handleLogout}
                    className="bg-red-600 hover:bg-red-700 text-white py-2 rounded-lg"
                >
                    {loading ? "Logging out..." : "Logout"}
                </button>

                <button
                    onClick={onClose}
                    className="bg-gray-200 hover:bg-gray-300 py-2 rounded-lg"
                >
                    Cancel
                </button>
            </div>
        </div>
    );
}

export function LeftPanel({ onClose }) {
    const location = useLocation();
    const { state } = useUserContext();
    const navigate = useNavigate();

    const go = (path) => {
        navigate(path);
        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex flex-row-reverse">
            {/* Overlay */}
            <div
                className="flex-1 bg-black/60"
                onClick={onClose}
            />

            {/* Drawer */}
            <aside className="w-[75%] max-w-xs bg-black text-white p-6 flex flex-col gap-8 animate-slide-in">
                <div className="flex justify-between items-center">
                    <h2 className="text-xl font-semibold">Menu</h2>
                    <FontAwesomeIcon
                        icon={faXmark}
                        className="text-2xl cursor-pointer"
                        onClick={onClose}
                    />
                </div>

                {state.userId && (
                    <div className="flex flex-col items-center gap-3 border border-gray-600 rounded-xl p-4">
                        <Avatar avatarurl={state.pfp} grow />
                        <span className="text-sm text-gray-300">
                            Welcome
                        </span>
                        <span className="font-semibold">
                            {state.username?.toUpperCase()}
                        </span>
                    </div>
                )}

                <nav className="flex flex-col gap-5 text-lg">
                    {location.pathname !== "/" && (
                        <button onClick={() => go("/")}>Dashboard</button>
                    )}

                    {!state.userId && (
                        <>
                            <button onClick={() => go("/register")}>
                                Register
                            </button>
                            <button onClick={() => go("/login")}>
                                Login
                            </button>
                        </>
                    )}

                    {location.pathname !== "/courses" && (
                        <button onClick={() => go("/courses")}>
                            Courses
                        </button>
                    )}

                    {state.rank === 100 && (
                        <button onClick={() => go("/admin")}>
                            Admin Panel
                        </button>
                    )}
                </nav>
            </aside>
        </div>
    );
}
