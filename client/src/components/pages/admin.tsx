import { Header } from "../UI";
import { useState } from "react";
import CreateCourse from "./createCourse";
import ManageUsers from "./manageUsers";
import ManageCourses from "./manageCourse";


export default function Admin() {
    const [activeTab, setActiveTab] = useState("courses");

    return (
        <div className="w-dvw h-dvh bg-gray-100 flex flex-col overflow-y-scroll overflow-x-hidden">
            <Header />

            <div className="pt-16 flex flex-row overflow-hidden">
                {/* SIDEBAR */}
                <aside className="bg-white border-r h-[calc(100dvh-64px)] p-4 flex flex-col gap-2">
                    <button
                        className={`p-2 rounded-lg text-left ${activeTab === "courses" ? "bg-blue-100" : "hover:bg-gray-100"
                            }`}
                        onClick={() => setActiveTab("courses")}
                    >
                        📤 Create Course
                    </button>

                    <button
                        className={`p-2 rounded-lg text-left ${activeTab === "managecourses"
                                ? "bg-blue-100"
                                : "hover:bg-gray-100"
                            }`}
                        onClick={() => setActiveTab("managecourses")}
                    >
                        🎓 Manage Courses
                    </button>


                    <button
                        className={`p-2 rounded-lg text-left ${activeTab === "users" ? "bg-blue-100" : "hover:bg-gray-100"
                            }`}
                        onClick={() => setActiveTab("users")}
                    >
                        👥 Manage Users
                    </button>
                </aside>

                {/* MAIN CONTENT */}
                <main className="p-6 overflow-auto grow w-[500px]">
                    {activeTab === "courses" && <CreateCourse />}
                    {activeTab === "users" && <ManageUsers />}
                    {activeTab === "managecourses" && <ManageCourses />}
                </main>
            </div>

        </div>
    );
}
