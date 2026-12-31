const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
require("dotenv").config({ path: path.join(__dirname, "../.env") });

/**
 * Automated Database Backup Script
 * Exports critical collections (Users, Products, Orders, Payments, Inventories, Categories, Coupons, AuditLogs)
 * to dated JSON archives for disaster recovery.
 */
const backupDatabase = async () => {
  const mongoUri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/cosmetics_web";
  const backupDir = path.join(__dirname, "../backups", new Date().toISOString().slice(0, 10));

  if (!fs.existsSync(backupDir)) {
    fs.mkdirSync(backupDir, { recursive: true });
  }

  console.log(`Connecting to MongoDB for automated backup: ${mongoUri}`);
  await mongoose.connect(mongoUri);

  const collections = await mongoose.connection.db.listCollections().toArray();
  console.log(`Found ${collections.length} collections. Starting export...`);

  for (const col of collections) {
    const colName = col.name;
    const data = await mongoose.connection.db.collection(colName).find({}).toArray();
    const filePath = path.join(backupDir, `${colName}.json`);
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
    console.log(`✓ Backed up ${colName} (${data.length} documents) -> ${filePath}`);
  }

  console.log(`\nDatabase backup completed successfully in: ${backupDir}`);
  await mongoose.disconnect();
};

if (require.main === module) {
  backupDatabase().catch((err) => {
    console.error("Backup failed:", err);
    process.exit(1);
  });
}

module.exports = backupDatabase;

