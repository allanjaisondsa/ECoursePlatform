import { Header } from "../UI";
import { useUserContext } from "../usercontext";
import { Link } from "react-router-dom";

const WHATSAPP_NUMBER = "918197366069"; // 👈 change this
const WHATSAPP_TEXT = encodeURIComponent(
  "Hi Vinutha, I want access to VIP courses."
);

export default function DashBoard() {
  const { state } = useUserContext();

  const roleLabel = !state.rank
    ? "Guest"
    : state.rank < 10
      ? "User"
      : state.rank === 100
        ? "Admin"
        : "VIP";

  return (
    <div className="w-screen min-h-dvh bg-gray-100">
      <Header />

      <div className="pt-16 flex">
        {/* LEFT PANEL (VIP ONLY) */}
        {state.rank >= 10 && (
          <aside className="hidden md:flex w-64 h-[calc(100vh-4rem)] bg-white border-r flex-col p-4 gap-4">
            <h2 className="text-lg font-semibold text-gray-800">
              🎓 Learning
            </h2>

            <Link
              to="/courses"
              className="p-2 rounded-lg hover:bg-gray-100 text-gray-700"
            >
              📚 My Courses
            </Link>
          </aside>
        )}

        {/* MAIN CONTENT */}
        <main className="flex-1 p-6 flex flex-col gap-6">
          {/* WELCOME CARD */}
          <div className="bg-white rounded-xl p-6 shadow-sm flex flex-col gap-2">
            <h1 className="text-2xl font-semibold text-gray-900">
              Welcome back 👋
            </h1>

            <p className="text-gray-600">
              Role:{" "}
              <span className="font-semibold uppercase text-blue-600">
                {roleLabel}
              </span>
            </p>

            {/* NON-VIP CTA */}
            {/* CTA SECTION */}
            {!state.userId && (
              <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-xl flex flex-col gap-2">
                <p className="text-sm text-blue-900 font-medium">
                  👋 New here?
                </p>
                <p className="text-sm text-blue-800">
                  Please register or login first to request VIP access.
                </p>

                <div className="flex gap-2 mt-2">
                  <Link
                    to="/register"
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg"
                  >
                    Register
                  </Link>

                  <Link
                    to="/login"
                    className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-lg"
                  >
                    Login
                  </Link>
                </div>
              </div>
            )}

            {state.userId && state.rank < 10 && (
              <div className="mt-4 p-4 bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200 rounded-xl flex flex-col gap-2">
                <p className="text-sm text-yellow-900 font-medium">
                  🔒 VIP access required
                </p>
                <p className="text-sm text-yellow-800">
                  You’re registered. Contact admin on WhatsApp to unlock premium courses.
                </p>

                <a
                  href={`https://wa.me/${WHATSAPP_NUMBER}?text=${WHATSAPP_TEXT}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center justify-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg w-fit"
                >
                  💬 Message on WhatsApp
                </a>
              </div>
            )}
          </div>

          {/* OPTIONAL QUICK ACTIONS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <ActionCard
              title="Browse Courses"
              desc="Explore available courses"
              to="/courses"
            />

            <ActionCard
              title="Profile"
              desc="View your account details"
              to="/profile"
            />

            {state.rank === 100 && (
              <ActionCard
                title="Admin Panel"
                desc="Manage users & courses"
                to="/admin"
              />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

/* REUSABLE CARD */
function ActionCard({ title, desc, to }) {
  const content = (
    <div className="bg-white p-5 rounded-xl shadow-sm hover:shadow-md transition cursor-pointer">
      <h3 className="font-semibold text-gray-900">{title}</h3>
      <p className="text-sm text-gray-600">{desc}</p>
    </div>
  );

  return to ? <Link to={to}>{content}</Link> : content;
}
