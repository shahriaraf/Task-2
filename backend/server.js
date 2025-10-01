require("dotenv").config();
const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const csv = require("csv-parser");
const { MongoClient } = require("mongodb");
const { generateSitesFromRecords } = require("./generator");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

const UPLOAD_DIR = process.env.UPLOAD_DIR || path.join(__dirname, "uploads");
const BUILD_DIR = path.resolve(process.env.BUILD_DIR || path.join(__dirname, "..", "build"));
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });
if (!fs.existsSync(BUILD_DIR)) fs.mkdirSync(BUILD_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => cb(null, `website_${Date.now()}${path.extname(file.originalname)}`)
});
const upload = multer({ storage });

const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) {
  console.error("Please set MONGODB_URI in .env");
  process.exit(1);
}
const client = new MongoClient(MONGODB_URI);
let db;

async function startDb() {
  await client.connect();
  db = client.db();
  console.log("Connected to MongoDB");
}
startDb().catch(err => { console.error(err); process.exit(1); });


app.post("/api/upload-csv", upload.single("file"), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No file uploaded" });

  const filePath = req.file.path;
  const records = [];
  fs.createReadStream(filePath)
    .pipe(csv({ skipLines: 0 }))
    .on("data", (row) => {
      const clean = {};
      Object.keys(row).forEach(k => clean[k.trim()] = (row[k] || "").trim());
      records.push(clean);
    })
    .on("end", async () => {
      try {
        const col = db.collection("websites");
 
        await col.insertMany(records.map(r => ({ ...r, createdAt: new Date() })));

        await generateSitesFromRecords(records, BUILD_DIR);
        res.json({ ok: true, inserted: records.length });
      } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
      }
    })
    .on("error", (err) => {
      console.error(err);
      res.status(500).json({ error: "Failed to parse CSV" });
    });
});


app.post("/api/generate-from-db", async (req, res) => {
  try {
    const col = db.collection("websites");
    const all = await col.find({}).toArray();
    await generateSitesFromRecords(all, BUILD_DIR);
    res.json({ ok: true, generated: all.length });
  } catch (err) { res.status(500).json({ error: err.message }); }
});


app.get("/api/sites", async (req, res) => {
  try {
    const col = db.collection("websites");
    const all = await col.find({}).project({ domain: 1, title: 1, phone: 1, address:1 }).toArray();
    res.json(all);
  } catch (err) { res.status(500).json({ error: err.message }); }
});


app.use("/sites", express.static(BUILD_DIR));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Backend listening on ${PORT}`));
