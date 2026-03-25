const mysql2 = require('mysql2')

const db = mysql2.createPool({
    host: 'localhost',
    user: 'teenqjde_allan',
    password: 'iamvigi24022004',
    database: 'teenqjde_ECommerce'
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