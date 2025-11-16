import { db } from "../config/firebase.js";

export const getUserAlerts = async (req, res, next) => {
  try {
    const { uid } = req.user;

    const snapshot = await db
      .collection("alerts")
      .where("userId", "==", uid)
      .where("active", "==", true)
      .get();

    const alerts = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    res.json(alerts);
  } catch (error) {
    next(error);
  }
};

export const createAlert = async (req, res, next) => {
  try {
    const { uid } = req.user;
    const { symbol, rule, note, condition, targetPrice } = req.body;

    const alert = {
      userId: uid,
      symbol: symbol.toUpperCase(),
      rule,
      note,
      condition,
      targetPrice: parseFloat(targetPrice),
      active: true,
      createdAt: new Date(),
    };

    const docRef = await db.collection("alerts").add(alert);

    res.status(201).json({
      id: docRef.id,
      ...alert,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteAlert = async (req, res, next) => {
  try {
    const { uid } = req.user;
    const { id } = req.params;

    const docRef = db.collection("alerts").doc(id);
    const doc = await docRef.get();

    if (!doc.exists || doc.data().userId !== uid) {
      return res.status(404).json({ error: "Alert not found" });
    }

    await docRef.delete();
    res.json({ message: "Alert deleted" });
  } catch (error) {
    next(error);
  }
};
