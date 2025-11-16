import express from "express";
import * as analysisController from "../controllers/analysisController.js";
import { authenticateUser, optionalAuth } from "../middleware/auth.js";

const router = express.Router();

router.get("/picks", optionalAuth, analysisController.getTodaysPicks);
router.get("/history", authenticateUser, analysisController.getUserAnalyses);

export default router;
