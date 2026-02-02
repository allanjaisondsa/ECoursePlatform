const mysql2 = require('mysql2')

const db = mysql2.createPool({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'vinu'
}
).promise()

async function checkDB() {
    try {
        await db.query("SELECT 1");
        console.log("✅ MySQL connected");
    } catch (err) {
        console.error("❌ MySQL connection failed:", err.message);
        process.exit(1);
    }
}

checkDB();


module.exports = db;