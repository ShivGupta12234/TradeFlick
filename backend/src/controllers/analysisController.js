import analysisService from "../services/analysisService.js";
import { db } from "../config/firebase.js";

export const getTodaysPicks = async (req, res, next) => {
  try {
    const userId = req.user?.uid;
    const picks = await analysisService.getTodaysPicks(userId);
    res.json(picks);
  } catch (error) {
    next(error);
  }
};

export const getUserAnalyses = async (req, res, next) => {
  try {
    const { uid } = req.user;
    const limit = parseInt(req.query.limit) || 10;

    const snapshot = await db
      .collection("analyses")
      .where("userId", "==", uid)
      .orderBy("createdAt", "desc")
      .limit(limit)
      .get();

    const analyses = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    res.json(analyses);
  } catch (error) {
    next(error);
  }
};
