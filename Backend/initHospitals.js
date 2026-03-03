const fs = require('fs');
const path = require('path');

const modelsDir = path.join(__dirname, 'models');
const controllersDir = path.join(__dirname, 'controllers');
const routesDir = path.join(__dirname, 'routes');

if (!fs.existsSync(modelsDir)) fs.mkdirSync(modelsDir, { recursive: true });
if (!fs.existsSync(controllersDir)) fs.mkdirSync(controllersDir, { recursive: true });
if (!fs.existsSync(routesDir)) fs.mkdirSync(routesDir, { recursive: true });

fs.writeFileSync(path.join(modelsDir, 'Hospital.js'), `import mongoose from "mongoose";

const hospitalSchema = new mongoose.Schema({
  name: { type: String, required: true },
  location: { type: String, required: true },
  contact: { type: String },
  distance: { type: String }
});

const Hospital = mongoose.model("Hospital", hospitalSchema);
export default Hospital;
`);

fs.writeFileSync(path.join(controllersDir, 'hospitalController.js'), `import Hospital from "../models/Hospital.js";

const getNearbyHospitals = async (req, res) => {
  try {
    const hospitals = await Hospital.find({});
    res.status(200).json(hospitals);
  } catch (error) {
    res.status(500).json({ message: "Server Error", error });
  }
};

export { getNearbyHospitals };
`);

fs.writeFileSync(path.join(routesDir, 'hospitalRoutes.js'), `import express from "express";
import { getNearbyHospitals } from "../controllers/hospitalController.js";

const router = express.Router();
router.get("/nearby", getNearbyHospitals);

export default router;
`);

const serverJsPath = path.join(__dirname, 'server.js');
let serverJs = fs.readFileSync(serverJsPath, 'utf8');
if (!serverJs.includes('hospitalRoutes')) {
    serverJs = serverJs.replace('import triageRoutes from "./routes/triageRoutes.js";', 'import triageRoutes from "./routes/triageRoutes.js";\nimport hospitalRoutes from "./routes/hospitalRoutes.js";');
    serverJs = serverJs.replace('app.use("/api/triage", triageRoutes);', 'app.use("/api/triage", triageRoutes);\napp.use("/api/hospitals", hospitalRoutes);');
    fs.writeFileSync(serverJsPath, serverJs);
}

console.log("Hospital endpoints created successfully");
