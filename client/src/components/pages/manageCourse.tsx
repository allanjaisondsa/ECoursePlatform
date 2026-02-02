import axios from "axios";
import { useEffect, useState } from "react";


export default function ManageCourses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios
      .get(`/api/courses`, { withCredentials: true })
      .then((res) => {
        setCourses(res.data.courseslist || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  function updateName(id, value) {
    setCourses((prev) =>
      prev.map((c) =>
        c.courseId === id ? { ...c, name: value } : c
      )
    );
  }

  function saveName(course) {
    axios.put(
      `/api/courses/update/${course.courseId}`,
      { name: course.name },
      { withCredentials: true }
    );
  }

  function updateBanner(courseId, file) {
    const fd = new FormData();
    fd.append("banner", file);

    axios
      .put(
        `/api/courses/update-banner/${courseId}`,
        fd,
        { withCredentials: true }
      )
      .then((res) => {
        setCourses((prev) =>
          prev.map((c) =>
            c.courseId === courseId
              ? { ...c, banner: res.data.banner }
              : c
          )
        );
      });
  }

  function deleteCourse(courseId) {
    if (!confirm("Delete this course?")) return;

    axios
      .delete(`/api/courses/delete/${courseId}`, {
        withCredentials: true,
      })
      .then(() =>
        setCourses((prev) =>
          prev.filter((c) => c.courseId !== courseId)
        )
      );
  }

  if (loading) return <p>Loading courses...</p>;

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm">
      <h2 className="text-xl font-semibold mb-4">
        Manage Courses
      </h2>

      {courses.length === 0 && (
        <p className="text-gray-500">No courses available</p>
      )}

      <div className="space-y-4">
        {courses.map((course) => (
          <div
            key={course.courseId}
            className="border rounded-lg p-4 flex flex-col gap-3"
          >
            <img
              src={`${course.banner}`}
              alt="banner"
              className="h-40 object-cover rounded"
            />

            <input
              value={course.name}
              onChange={(e) =>
                updateName(course.courseId, e.target.value)
              }
              className="border p-2 rounded"
            />

            <div className="flex gap-2 flex-col">
              <button
                onClick={() => saveName(course)}
                className="bg-blue-600 text-white px-4 py-1 rounded"
              >
                Save
              </button>

              <label className="bg-gray-200 px-4 py-1 rounded cursor-pointer">
                Change Banner
                <input
                  type="file"
                  hidden
                  accept="image/*"
                  onChange={(e) =>
                    updateBanner(course.courseId, e.target.files[0])
                  }
                />
              </label>

              <button
                onClick={() => deleteCourse(course.courseId)}
                className="bg-red-600 text-white px-4 py-1 rounded"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
