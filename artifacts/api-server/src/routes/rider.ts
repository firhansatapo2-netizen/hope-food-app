import { Router } from "express";
import { riders, orders, reviews, transactions, genId, Order } from "../store.js";
import { authMiddleware, requireRole, AuthRequest } from "../middlewares/auth.js";
import { buildBreakdown } from "./restaurant.js";

const router = Router();

const enrichRiderOrder = (o: Order) => {
  const { restaurants } = require("../store.js");
  const restaurant = restaurants.find((r: { id: number }) => r.id === o.restaurantId);
  return {
    ...o,
    restaurantName: restaurant?.restaurantName,
    restaurantPhotoUrl: restaurant?.photoUrl,
    restaurantLat: restaurant?.lat,
    restaurantLng: restaurant?.lng,
  };
};

router.get("/rider/available-jobs", authMiddleware as any, requireRole("rider") as any, (req: AuthRequest, res) => {
  const rider = riders.find(r => r.id === req.userId);
  if (!rider || rider.status !== "approved") { res.status(403).json({ error: "Not approved" }); return; }
  const batchCount = orders.filter(o => o.riderId === req.userId && ["accepted", "preparing", "calling_rider", "picked_up"].includes(o.status)).length;
  if (batchCount >= 3) { res.json([]); return; }
  const available = orders.filter(o => o.status === "calling_rider" && o.riderId === null);
  const { restaurants } = require("../store.js");
  res.json(available.map(o => {
    const r = restaurants.find((x: { id: number }) => x.id === o.restaurantId);
    return { ...o, restaurantName: r?.restaurantName, restaurantPhotoUrl: r?.photoUrl, restaurantLat: r?.lat, restaurantLng: r?.lng };
  }));
});

router.patch("/rider/accept-job/:orderId", authMiddleware as any, requireRole("rider") as any, (req: AuthRequest, res) => {
  const orderId = parseInt(req.params.orderId);
  const order = orders.find(o => o.id === orderId);
  if (!order || order.status !== "calling_rider") { res.status(400).json({ error: "Job not available" }); return; }
  const batchCount = orders.filter(o => o.riderId === req.userId && ["accepted", "preparing", "calling_rider", "picked_up"].includes(o.status)).length;
  if (batchCount >= 3) { res.status(400).json({ error: "Max 3 jobs reached" }); return; }
  order.riderId = req.userId!;
  order.updatedAt = new Date().toISOString();
  res.json(order);
});

router.get("/rider/batch-jobs", authMiddleware as any, requireRole("rider") as any, (req: AuthRequest, res) => {
  const active = orders.filter(o => o.riderId === req.userId && ["accepted", "preparing", "calling_rider", "picked_up"].includes(o.status));
  const { restaurants } = require("../store.js");
  res.json(active.map(o => {
    const r = restaurants.find((x: { id: number }) => x.id === o.restaurantId);
    return { ...o, restaurantName: r?.restaurantName, restaurantPhotoUrl: r?.photoUrl, restaurantLat: r?.lat, restaurantLng: r?.lng };
  }));
});

router.post("/rider/share-job/:orderId", authMiddleware as any, requireRole("rider") as any, (req: AuthRequest, res) => {
  const orderId = parseInt(req.params.orderId);
  const { targetRiderId } = req.body;
  const order = orders.find(o => o.id === orderId && o.riderId === req.userId);
  if (!order) { res.status(404).json({ error: "Not found" }); return; }
  const targetRider = riders.find(r => r.id === targetRiderId && r.status === "approved");
  if (!targetRider) { res.status(404).json({ error: "Rider not found" }); return; }
  order.riderId = targetRiderId;
  order.updatedAt = new Date().toISOString();
  res.json(order);
});

router.get("/rider/me", authMiddleware as any, requireRole("rider") as any, (req: AuthRequest, res) => {
  const rider = riders.find(r => r.id === req.userId);
  if (!rider) { res.status(404).json({ error: "Not found" }); return; }
  res.json({ ...rider, password: undefined });
});

router.patch("/rider/me", authMiddleware as any, requireRole("rider") as any, (req: AuthRequest, res) => {
  const rider = riders.find(r => r.id === req.userId);
  if (!rider) { res.status(404).json({ error: "Not found" }); return; }
  const { name, phone, profilePhotoUrl, isOnline, currentLat, currentLng } = req.body;
  if (name != null) rider.name = name;
  if (phone != null) rider.phone = phone;
  if (profilePhotoUrl != null) rider.profilePhotoUrl = profilePhotoUrl;
  if (isOnline != null) rider.isOnline = isOnline;
  if (currentLat != null) rider.currentLat = currentLat;
  if (currentLng != null) rider.currentLng = currentLng;
  res.json({ ...rider, password: undefined });
});

router.patch("/rider/me/bank", authMiddleware as any, requireRole("rider") as any, (req: AuthRequest, res) => {
  const rider = riders.find(r => r.id === req.userId);
  if (!rider) { res.status(404).json({ error: "Not found" }); return; }
  const { bankName, bankAccountNumber, accountName } = req.body;
  rider.bankName = bankName;
  rider.bankAccountNumber = bankAccountNumber;
  rider.accountName = accountName;
  res.json({ ...rider, password: undefined });
});

router.get("/rider/me/earnings", authMiddleware as any, requireRole("rider") as any, (req: AuthRequest, res) => {
  const period = (req.query.period as string) || "daily";
  const rider = riders.find(r => r.id === req.userId);
  if (!rider) { res.status(404).json({ error: "Not found" }); return; }
  const myOrders = orders.filter(o => o.riderId === req.userId && o.status === "delivered");
  const now = new Date();
  const filtered = myOrders.filter(o => {
    const d = new Date(o.createdAt);
    if (period === "daily") return d.toDateString() === now.toDateString();
    if (period === "weekly") return (now.getTime() - d.getTime()) < 7 * 86400000;
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });
  const totalEarnings = filtered.reduce((s, o) => s + o.deliveryFee, 0);
  const dailyBreakdown = buildBreakdown(myOrders, period);
  res.json({ totalEarnings, totalOrders: filtered.length, period, balance: rider.balance, dailyBreakdown });
});

router.post("/rider/me/withdraw", authMiddleware as any, requireRole("rider") as any, (req: AuthRequest, res) => {
  const rider = riders.find(r => r.id === req.userId);
  if (!rider) { res.status(404).json({ error: "Not found" }); return; }
  const { amount } = req.body;
  if (amount > rider.balance) { res.status(400).json({ error: "Insufficient balance" }); return; }
  rider.balance -= amount;
  transactions.push({ id: genId(), userId: rider.id, userRole: "rider", type: "withdrawal", amount, orderId: null, createdAt: new Date().toISOString() });
  res.json({ success: true, amount, newBalance: rider.balance, message: "โอนเงินสำเร็จ" });
});

router.get("/rider/me/reviews", authMiddleware as any, requireRole("rider") as any, (req: AuthRequest, res) => {
  const riderReviews = reviews.filter(r => r.riderId === req.userId);
  res.json(riderReviews);
});

router.get("/rider/nearby", authMiddleware as any, requireRole("rider") as any, (req: AuthRequest, res) => {
  const { lat, lng, radius } = req.query;
  const r = parseFloat(radius as string) || 2.5;
  const nearbyRiders = riders.filter(rider => {
    if (rider.id === req.userId || !rider.isOnline || rider.status !== "approved") return false;
    if (!rider.currentLat || !rider.currentLng) return false;
    const dist = Math.sqrt(Math.pow((rider.currentLat - parseFloat(lat as string)) * 111, 2) + Math.pow((rider.currentLng - parseFloat(lng as string)) * 111 * Math.cos(parseFloat(lat as string) * Math.PI / 180), 2));
    return dist <= r;
  });
  res.json(nearbyRiders.map(r => ({ ...r, password: undefined })));
});

export default router;
