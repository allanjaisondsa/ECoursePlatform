import { useEffect, useState } from "react";
import { useUserContext } from "../usercontext";
import axios from "axios";
import { Avatar, Header } from "../UI";
import { useNavigate } from "react-router-dom";

const API = import.meta.env.VITE_API_URL;

export default function Courses({ ignoreId = null }) {
  const { state } = useUserContext();
  const [loading, setLoading] = useState(true);
  const [courselist, setCourselist] = useState([]);
  const navigate = useNavigate();

  const canAccessCourse = state.rank >= 10;

  useEffect(() => {
    async function getCourses() {
      try {
        const res = await axios.get(`/api/courses`, {
          withCredentials: true,
        });

        if (res.data.msg === "Success") {
          const list = ignoreId
            ? res.data.courseslist.filter(
                (c) => c.courseId !== ignoreId
              )
            : res.data.courseslist;

          setCourselist(list);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    getCourses();
  }, [ignoreId]);

  const handleEnterCourse = (courseId) => {
    navigate(`/courses/${courseId}`);
  };

  if (loading) {
    return (
      <div className="min-h-dvh flex items-center justify-center">
        <span className="text-gray-500">Loading courses...</span>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-gray-100">
      {ignoreId === null && <Header />}

      <div
        className={`pt-20 px-4 grid gap-6 ${
          ignoreId === null
            ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
            : "grid-cols-1"
        }`}
      >
        {courselist.length === 0 && (
          <p className="text-gray-500 text-center col-span-full">
            No courses available
          </p>
        )}

        {courselist.map((course) => (
          <div
            key={course.courseId}
            onClick={() => {
              if (!canAccessCourse) return;
              handleEnterCourse(course.courseId);
            }}
            className={`
              relative bg-white rounded-2xl shadow-sm overflow-hidden
              transition hover:shadow-md
              ${canAccessCourse ? "cursor-pointer" : "cursor-not-allowed"}
            `}
          >
            {/* BANNER */}
            <div
              className={`aspect-video bg-cover bg-center ${
                !canAccessCourse ? "opacity-70" : ""
              }`}
              style={{
                backgroundImage: `url(${course.banner})`,
              }}
            />

            {/* INFO */}
            <div className="p-4 flex items-center gap-3">
              <Avatar avatarurl={course.pfp} />
              <div className="font-semibold text-gray-900 truncate">
                {course.name}
              </div>
            </div>

            {/* LOCK OVERLAY */}
            {!canAccessCourse && (
              <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center text-white text-center px-4">
                <span className="text-lg font-semibold mb-2">
                  🔒 VIP Only
                </span>
                <p className="text-sm text-gray-200 mb-3">
                  Register & contact admin to unlock this course
                </p>
                <button
                  className="px-4 py-2 bg-yellow-500 hover:bg-yellow-600 text-black rounded-lg"
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate("/");
                  }}
                >
                  Upgrade Access
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
