const router = require("express").Router();
const { randomUUID } = require("crypto");
const db = require("../../config/db");
const upload = require('../../config/upload')
/**
 * GET ALL USERS (except self)
 */
router.get("/getusers", getUsers);

/**
 * UPDATE USER RANK
 */
router.post("/updaterank", updateRank);


router.post(
    "/createcourse",

    upload.fields([
        { name: "banner", maxCount: 1 },
        { name: "video", maxCount: 1 },
    ]),

    async (req, res) => {
        try {
            const adminId = req.cookies.userId;
            if (!adminId) return res.status(401).json({ msg: "Not Authorized" });

            const [[admin]] = await db.query(
                "SELECT rank FROM users WHERE userId=?",
                [adminId]
            );
            if (!admin || admin.rank < 100) {
                return res.status(403).json({ msg: "Admin only" });
            }

            // ✅ req.body NOW EXISTS
            const { name } = req.body;

            const courseId = randomUUID();

            // 1️⃣ create course
            const [result] = await db.query(
                "INSERT INTO courses (name, uploaderId,courseId) VALUES (?, ?, ?)",
                [name, adminId, courseId]
            );



            // 2️⃣ build URL paths
            const bannerFile = req.files.banner[0].filename;
            const videoFile = req.files.video[0].filename;

            const bannerPath = `/uploads/banners/${bannerFile}`;
            const videoPath = `/uploads/videos/${videoFile}`;

            // 3️⃣ update course
            await db.query(
                "UPDATE courses SET banner=?, videourl=? WHERE courseId=?",
                [bannerPath, videoPath, courseId]
            );

            res.json({
                msg: "Course created",
                courseId,
                videoPath,
            });
        } catch (err) {
            console.error(err);
            res.status(500).json({ msg: "Upload failed" });
        }
    }
);



/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */
async function getUsers(req, res) {
    try {
        const adminId = req.cookies.userId;
        if (!adminId) {
            return res.status(401).json({ msg: "Not Authorized" });
        }

        // ✅ verify admin
        const [[admin]] = await db.query(
            "SELECT rank FROM users WHERE userId = ?",
            [adminId]
        );

        if (!admin || admin.rank < 100) {
            return res.status(403).json({ msg: "Admin only" });
        }

        const [rows] = await db.query(
            "SELECT userId, email, rank, pfp FROM users WHERE userId != ?",
            [adminId]
        );

        return res.status(200).json({
            msg: "Success",
            users: rows,
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ msg: "Server error" });
    }
}

/**
 * UPDATE USER RANK
 */
async function updateRank(req, res) {
    try {
        const adminId = req.cookies.userId;
        const { userId, rank } = req.body;

        if (!adminId) {
            return res.status(401).json({ msg: "Not Authorized" });
        }

        if (!userId || typeof rank !== "number") {
            return res.status(400).json({ msg: "Invalid data" });
        }

        // ✅ verify admin
        const [[admin]] = await db.query(
            "SELECT rank FROM users WHERE userId = ?",
            [adminId]
        );

        if (!admin || admin.rank < 100) {
            return res.status(403).json({ msg: "Admin only" });
        }

        // ❌ prevent admin demoting himself
        if (adminId === userId) {
            return res.status(400).json({ msg: "Cannot change your own rank" });
        }

        await db.query(
            "UPDATE users SET rank = ? WHERE userId = ?",
            [rank, userId]
        );

        return res.status(200).json({ msg: "Rank updated" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ msg: "Server error" });
    }
}


module.exports = router;
