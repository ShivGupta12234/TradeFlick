import express from "express";
import * as stockController from "../controllers/stockController.js";
import { optionalAuth } from "../middleware/auth.js";

const router = express.Router();

router.get("/search", stockController.searchStocks);
router.get("/market-overview", stockController.getMarketOverview);
router.get("/:symbol", optionalAuth, stockController.getStockDetails);
router.get("/:symbol/price", stockController.getStockPrice);

export default router;
