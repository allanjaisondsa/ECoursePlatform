require('dotenv').config();

const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const { randomUUID } = require('crypto')
const cookie_parser = require('cookie-parser');
const path = require('path');

const courseRouter = require('./routes/courses/courseRouter')
const authRouter = require('./routes/auth/authRouter');
const adminRouter = require('./routes/admin/adminRouter');
const profileRouter = require('./routes/profile/profileRouter')


const app = express();

app.use(express.json())

app.use(cors({
    origin:true,
    credentials: true
}))

app.use(cookie_parser());

app.use('/api/auth', authRouter);
app.use('/api/courses', courseRouter);
app.use('/api/admin', adminRouter)
app.use("/api/profile", profileRouter);


app.use("/uploads", express.static("uploads", {
    acceptRanges: true
}));

const CLIENT_BUILD_PATH = path.join(__dirname, "client", "dist");

app.use(express.static(CLIENT_BUILD_PATH));

// 🔥 React Router fallback
app.get("/", (req, res) => {
    res.sendFile(path.join(CLIENT_BUILD_PATH, "index.html"));
});

app.listen(3000, (req, res) => {
    console.log('server running on port 3000')
})