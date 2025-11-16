import express from "express";
import * as alertController from "../controllers/alertController.js";
import { authenticateUser } from "../middleware/auth.js";

const router = express.Router();

router.get("/", authenticateUser, alertController.getUserAlerts);
router.post("/", authenticateUser, alertController.createAlert);
router.delete("/:id", authenticateUser, alertController.deleteAlert);

export default router;
