import api from "../../api";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Avatar, Header } from "../UI";
import Courses from "./courses";


export default function CourseDetail() {
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [videodetails, setVideoDetails] = useState(null);

  useEffect(() => {
    async function getDescription() {
      try {
        const res = await api.post(
          `/api/courses/getvideodescription`,
          { courseId: id },
          { withCredentials: true }
        );

        if (res.data.courseinfo) {
          setVideoDetails(res.data.courseinfo);
        }
      } finally {
        setLoading(false);
      }
    }

    getDescription();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-dvh flex items-center justify-center text-gray-600">
        Loading course…
      </div>
    );
  }

  if (!videodetails) return null;

  return (
    <div className="h-dvh bg-gray-100 flex flex-col overflow-hidden">
      <Header />

      {/* VIDEO SECTION */}
      <section className="pt-16 bg-black">
        <div className="max-w-6xl mx-auto">
          <video
            controls
            className="w-full max-h-[70vh] bg-black rounded-b-xl"
          >
            <source
              src={`/vinutha/api/courses/video/${id}`}
              type="video/mp4"
            />
          </video>
        </div>
      </section>

      {/* COURSE DETAILS */}
      <section className="max-w-6xl mx-auto w-full px-4 py-6 bg-white shadow-sm rounded-b-xl">
        {/* TITLE */}
        <h1 className="text-2xl sm:text-3xl font-semibold text-gray-900">
          {videodetails.name}
        </h1>

        {/* META */}
        <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-gray-600">
          <span>
            📅 Uploaded on{" "}
            <span className="font-medium text-gray-800">
              {new Date(videodetails.created).toLocaleDateString()}
            </span>
          </span>
        </div>

        {/* INSTRUCTOR */}
        <div className="mt-5 flex items-center gap-4 p-4 bg-gray-50 rounded-xl">
          <Avatar avatarurl={videodetails.pfp} />

          <div className="flex flex-col">
            <span className="text-xs uppercase text-gray-500">
              Instructor
            </span>
            <span className="font-semibold text-gray-900">
              {videodetails.username?.toUpperCase()}
            </span>
          </div>
        </div>
      </section>

      {/* MORE COURSES */}
      <section className="max-w-6xl mx-auto w-full px-4 py-8 overflow-x-hidden overflow-y-scroll">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          More Courses
        </h2>

        <Courses ignoreId={videodetails.courseId} />
      </section>
    </div>
  );
}
