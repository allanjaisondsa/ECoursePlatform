import axios from "axios";
import { useState } from "react";

export default function CreateCourse() {
    const [name, setName] = useState("");
    const [banner, setBanner] = useState(null);
    const [video, setVideo] = useState(null);
    const [loading, setLoading] = useState(false);
    const [progress, setProgress] = useState(0);


    async function handleSubmit(e) {
        e.preventDefault();

        if (!name || !banner || !video) {
            alert("All fields are required");
            return;
        }

        const formData = new FormData();
        formData.append("name", name);
        formData.append("banner", banner);
        formData.append("video", video);

        try {
            setLoading(true);

            const res = await axios.post(
                `/api/admin/createcourse`,
                formData,
                {
                    withCredentials: true,
                    headers: { "Content-Type": "multipart/form-data" },
                    onUploadProgress: (e) => {
                        const percent = Math.round((e.loaded * 100) / e.total);
                        setProgress(percent);
                    },
                }
            );


            alert("Course created successfully");
            setName("");
            setBanner(null);
            setVideo(null);
        } catch (err) {
            alert("Failed to upload course");
            console.error(err);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="bg-white rounded-xl p-6 shadow-sm w-full">
            <h2 className="text-xl font-semibold mb-4">Create New Course</h2>

            {loading && (
                <>
                    <div className="w-full bg-gray-200 rounded-full h-3 mt-2">
                        <div
                            className="bg-blue-600 h-3 rounded-full transition-all"
                            style={{ width: `${progress}%` }}
                        />
                    </div>
                    <p className="text-sm text-gray-600 mt-1">{progress}%</p>
                </>
            )}


            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <label>Course Name</label>
                <input
                    type="text"
                    className="border p-2 rounded"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                />

                <label>Banner Image</label>
                <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setBanner(e.target.files[0])}
                />

                <label>Video File</label>
                <input
                    type="file"
                    accept="video/*"
                    onChange={(e) => setVideo(e.target.files[0])}
                />

                <button
                    type="submit"
                    disabled={loading}
                    className="bg-blue-600 text-white py-2 rounded-lg disabled:opacity-50"
                >
                    {loading ? "Uploading..." : "Upload & Create"}
                </button>
            </form>
        </div>
    );
}
