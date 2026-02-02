const router = require("express").Router();
const db = require("../../config/db");
const uploadPfp = require("../../config/pfpupload");

// GET profile
router.get("/", async (req, res) => {
    const userId = req.cookies.userId;
    if (!userId) return res.status(401).json({ msg: "Unauthorized" });

    const [[user]] = await db.query(
        "SELECT username,email,pfp FROM users WHERE userId=?",
        [userId]
    );

    res.json({ user });
});

// UPDATE username
router.put("/username", async (req, res) => {
    const userId = req.cookies.userId;
    const { username } = req.body;

    if (!userId) return res.status(401).json({ msg: "Unauthorized" });

    await db.query(
        "UPDATE users SET username=? WHERE userId=?",
        [username, userId]
    );

    res.json({ msg: "Username updated" });
});

// UPDATE pfp
router.put(
    "/pfp",
    uploadPfp.single("pfp"),
    async (req, res) => {
        const userId = req.cookies.userId;
        if (!userId) return res.status(401).json({ msg: "Unauthorized" });

        const pfpPath = `/uploads/pfp/${req.file.filename}`;

        await db.query(
            "UPDATE users SET pfp=? WHERE userId=?",
            [pfpPath, userId]
        );

        res.json({ msg: "Profile picture updated", pfp: pfpPath });
    }
);

module.exports = router;
