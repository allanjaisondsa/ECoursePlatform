require('dotenv').config();

const db = require('./config/db');
const bcrypt = require('bcrypt');
const { randomUUID } = require('crypto');

// ── Admin credentials (change these before running) ──────────────────────────
const ADMIN_EMAIL    = 'admin@vinutha.com';
const ADMIN_PASSWORD = 'Admin@1234';
const ADMIN_USERNAME = 'Admin';
const ADMIN_PHONENO  = '0000000000';
// ─────────────────────────────────────────────────────────────────────────────

async function init() {
    console.log('🔧 Creating tables...\n');

    // USERS table
    await db.query(`
        CREATE TABLE IF NOT EXISTS users (
            userId      VARCHAR(36)  PRIMARY KEY,
            email       VARCHAR(255) UNIQUE NOT NULL,
            password    VARCHAR(255) NOT NULL,
            phoneno     VARCHAR(20),
            rank        INT          DEFAULT 1,
            allowaccess TINYINT(1)   DEFAULT 0,
            username    VARCHAR(100),
            pfp         VARCHAR(500)
        )
    `);
    console.log('✅ Table `users` ready');

    // COURSES table
    await db.query(`
        CREATE TABLE IF NOT EXISTS courses (
            courseId   VARCHAR(36)  PRIMARY KEY,
            name       VARCHAR(255) NOT NULL,
            banner     VARCHAR(500),
            videourl   VARCHAR(500),
            uploaderId VARCHAR(36),
            created    DATETIME     DEFAULT NOW(),
            FOREIGN KEY (uploaderId) REFERENCES users(userId) ON DELETE SET NULL
        )
    `);
    console.log('✅ Table `courses` ready\n');

    // Insert admin user (skip if email already exists)
    const [existing] = await db.query(
        'SELECT userId FROM users WHERE email = ?',
        [ADMIN_EMAIL]
    );

    if (existing.length > 0) {
        console.log(`ℹ️  Admin user already exists (${ADMIN_EMAIL}), skipping insert.`);
    } else {
        const userId         = randomUUID();
        const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 12);

        await db.query(
            `INSERT INTO users (userId, email, password, phoneno, rank, allowaccess, username)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [userId, ADMIN_EMAIL, hashedPassword, ADMIN_PHONENO, 100, 1, ADMIN_USERNAME]
        );

        console.log('🎉 Admin user created successfully!\n');
        console.log('┌────────────────────────────────────────┐');
        console.log('│          ADMIN LOGIN CREDENTIALS        │');
        console.log('├────────────────────────────────────────┤');
        console.log(`│  Email    : ${ADMIN_EMAIL.padEnd(27)}│`);
        console.log(`│  Password : ${ADMIN_PASSWORD.padEnd(27)}│`);
        console.log('└────────────────────────────────────────┘');
    }

    process.exit(0);
}

init().catch(err => {
    console.error('❌ Init failed:', err.message);
    process.exit(1);
});
