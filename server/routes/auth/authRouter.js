
const { randomUUID } = require('crypto');
const db = require('../../config/db');
const bcrypt = require('bcrypt')

const router = require('express').Router();

router.get('/getuserinfo', getuserinfo)
router.post('/login', login)
router.post('/register', register)
router.get('/logout', logout)


/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */

async function getuserinfo(req, res) {
    const userId = req.cookies.userId;

    if (!userId) return res.status(401).json({ msg: "Not Authorized" })

    const [rows] = await db.query('SELECT userId,rank,username,pfp from users where userId=?', [userId])
    if (!rows.length) return res.status(401).json({ msg: "No Such User" })

    return res.status(200).json({ msg: "Success", userinfo: rows[0] })
}

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */

async function login(req, res) {
    const { email, password } = req.body;
    const newemail = email.toLowerCase().trim();
    const newpassword = password.trim();

    const [rows] = await db.query("SELECT userId,password,rank,allowaccess from users where email= ?", [newemail]);

    if (!rows.length) return res.status(401).json({ msg: "No Such Email" })

    const passwordCheck = await bcrypt.compare(newpassword, rows[0].password);

    if (!passwordCheck) return res.status(401).json({ msg: "Invalid Password" })

    res.cookie('userId', rows[0].userId, {
        httpOnly: true,
        sameSite: "lax",
        maxAge: 1000 * 60 * 60 * 24 * 365,
        secure: false
    })

    res.status(200).json({
        msg: "Login Success", userinfo: {
            userId: rows[0].userId,
            rank: rows[0].rank,
            allowaccess: rows[0].allowaccess
        }
    }
    )

}

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */
async function register(req, res) {
    const { email, password, phoneno } = req.body;
    const newemail = email.toLowerCase().trim();
    const newpassword = password.trim();
    const newphoneno = phoneno.trim();

    const userId=randomUUID();

    const hashedpassword = await bcrypt.hash(newpassword, 12);

    const [result] = await db.query("INSERT INTO users (userId,email,password,phoneno,rank) VALUES(?,?,?,?,?)", [userId ,newemail, hashedpassword, newphoneno, 1]);


    if (!result) return res.status(401).json({ msg: "Failed To Create Account" })

    res.cookie('userId', userId, {
        httpOnly: true,
        sameSite: "lax",
        maxAge: 1000 * 60 * 60 * 24 * 365,
        secure: false
    })

    res.status(200).json({
        msg: "Register Success", userinfo: {
            userId: userId,
            rank: "user",
            allowaccess: 0
        }
    }
    )

}

/**
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */
async function logout(req, res) {
    const userId = req.cookies.userId;

    if (!userId) return res.json({ msg: "NotAuthorized" })

    res.clearCookie('userId');

    return res.status(200).json({ msg: "Success" })

}

module.exports = router