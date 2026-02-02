

const db = require('../../config/db');
const upload=require('../../config/upload')

const router = require('express').Router();
const path = require('path')
const fs = require('fs')

router.get('/', getAllCourses)
router.get('/video/:id', getCourseVideo)
router.post('/getvideodescription', getVideoDescription)
router.put('/update/:id', updateCourse);
router.put(
    "/update-banner/:id",
    upload.single("banner"),
    updateCourseBanner
);
router.delete('/delete/:id', deleteCourse);




/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */

async function getAllCourses(req, res) {
    const [rows] = await db.query(
        'SELECT c.*, u.pfp FROM courses c JOIN users u ON u.userId = c.uploaderId'
    );

    if (!rows.length) {
        return res.status(200).json({
            msg: "No Courses Available",
            courseslist: []
        });
    }

    return res.json({ msg: "Success", courseslist: rows });
}

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */

async function getCourseVideo(req, res) {
    const courseId = req.params.id;
    const userId = req.cookies.userId;

    if (!userId) return res.status(401).json({ msg: "Not Authorized" });

    const [[{ rank }]] = await db.query('SELECT rank from users where userId=?', [userId]);

    if (rank < 10) return res.status(401).json({ msg: "Not Enough Permission" });

    const [[course]] = await db.query('SELECT videourl from courses where courseId=?', [courseId])

    if (!course) return res.status(404).json({ msg: "No such Course" })

    const videourl = course.videourl;
    const videopath = path.join(__dirname, `../../${videourl}`)

    //

    try {
        const stats = fs.statSync(videopath);
        const fileSize = stats.size;

        const range = req.headers.range;

        if (!range) return res.status(400).send("Range header required");

        const CHUNK_SIZE = 10 ** 6; // 1MB
        const start = Number(range.replace(/\D/g, ""));
        const end = Math.min(start + CHUNK_SIZE, fileSize - 1);


        res.writeHead(206, {
            "Content-Range": `bytes ${start}-${end}/${fileSize}`,
            "Accept-Ranges": "bytes",
            "Content-Length": end - start + 1,
            "Content-Type": "video/mp4",
        });


        const videoStream = fs.createReadStream(videopath, { start, end });
        videoStream.pipe(res);
    }
    catch (err) {
        console.log(err);
        return res.status(404)
    }

}


/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */

async function getVideoDescription(req, res) {
    const userId = req.cookies.userId;
    const { courseId } = req.body;

    if (!userId) return res.status(401).json({ msg: "Not Authorized" });

    const [[{ rank }]] = await db.query('SELECT rank from users where userId=?', [userId]);

    if (rank < 10) return res.status(401).json({ msg: "Not Enough Permission" });

    const [[course]] = await db.query('SELECT c.name,c.courseId,c.created,u.username,u.pfp from courses c,users u where c.courseId=? ', [courseId])

    if (!course) return res.status(404).json({ msg: "No such Course" })

    return res.status(200).json({ msg: "Success", courseinfo: course })

}

async function updateCourse(req, res) {
    try {
        const adminId = req.cookies.userId;
        const courseId = req.params.id;
        const { name } = req.body;

        if (!adminId) return res.status(401).json({ msg: "Not Authorized" });

        const [[admin]] = await db.query(
            "SELECT rank FROM users WHERE userId=?",
            [adminId]
        );
        if (admin.rank < 100) {
            return res.status(403).json({ msg: "Admin only" });
        }

        await db.query(
            "UPDATE courses SET name=? WHERE courseId=?",
            [name, courseId]
        );

        return res.json({ msg: "Course updated" });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ msg: "Update failed" });
    }
}

async function updateCourseBanner(req, res) {
  try {
    const courseId = req.params.id;

    const bannerFile = req.file.filename;
    const bannerPath = `/uploads/banners/${bannerFile}`;

    await db.query(
      "UPDATE courses SET banner=? WHERE courseId=?",
      [bannerPath, courseId]
    );

    return res.json({ msg: "Banner updated", banner: bannerPath });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ msg: "Banner update failed" });
  }
}

async function deleteCourse(req, res) {
  try {
    const adminId = req.cookies.userId;
    const courseId = req.params.id;

    if (!adminId) return res.status(401).json({ msg: "Not Authorized" });

    const [[admin]] = await db.query(
      "SELECT rank FROM users WHERE userId=?",
      [adminId]
    );
    if (admin.rank < 100) {
      return res.status(403).json({ msg: "Admin only" });
    }

    // 🔥 get file paths
    const [[course]] = await db.query(
      "SELECT banner, videourl FROM courses WHERE courseId=?",
      [courseId]
    );

    if (!course) return res.status(404).json({ msg: "Course not found" });

    // delete files safely
    [course.banner, course.videourl].forEach(p => {
      if (p) {
        const fullPath = path.join(__dirname, `../../${p}`);
        if (fs.existsSync(fullPath)) fs.unlinkSync(fullPath);
      }
    });

    await db.query("DELETE FROM courses WHERE courseId=?", [courseId]);

    return res.json({ msg: "Course deleted" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ msg: "Delete failed" });
  }
}



module.exports = router;