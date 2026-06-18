import { Router } from "express";
import { restaurants, orders, transactions, customers, riders, genId } from "../store.js";
import { authMiddleware, requireRole, AuthRequest } from "../middlewares/auth.js";

const router = Router();

router.get("/restaurants", (req, res) => {
  const approved = restaurants.filter(r => r.status === "approved");
  res.json(approved.map(r => ({
    id: r.id, restaurantName: r.restaurantName, ownerName: r.ownerName,
    address: r.address, phone: r.phone, email: r.email,
    photoUrl: r.photoUrl, lat: r.lat, lng: r.lng,
    status: r.status, rating: r.rating, totalOrders: r.totalOrders,
    bankName: r.bankName, bankAccountNumber: r.bankAccountNumber,
    balance: r.balance, createdAt: r.createdAt,
  })));
});

router.get("/restaurants/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const r = restaurants.find(x => x.id === id);
  if (!r) { res.status(404).json({ error: "Not found" }); return; }
  res.json({
    id: r.id, restaurantName: r.restaurantName, ownerName: r.ownerName,
    address: r.address, phone: r.phone, email: r.email,
    photoUrl: r.photoUrl, lat: r.lat, lng: r.lng,
    status: r.status, rating: r.rating, totalOrders: r.totalOrders,
    balance: r.balance, createdAt: r.createdAt,
  });
});

router.get("/restaurants/me", authMiddleware as any, requireRole("restaurant") as any, (req: AuthRequest, res) => {
  const r = restaurants.find(x => x.id === req.userId);
  if (!r) { res.status(404).json({ error: "Not found" }); return; }
  res.json({
    id: r.id, restaurantName: r.restaurantName, ownerName: r.ownerName,
    address: r.address, phone: r.phone, email: r.email,
    photoUrl: r.photoUrl, lat: r.lat, lng: r.lng,
    status: r.status, rating: r.rating, totalOrders: r.totalOrders,
    bankName: r.bankName, bankAccountNumber: r.bankAccountNumber,
    balance: r.balance, createdAt: r.createdAt,
  });
});

router.patch("/restaurants/me", authMiddleware as any, requireRole("restaurant") as any, (req: AuthRequest, res) => {
  const r = restaurants.find(x => x.id === req.userId);
  if (!r) { res.status(404).json({ error: "Not found" }); return; }
  const { restaurantName, address, phone, photoUrl, lat, lng } = req.body;
  if (restaurantName) r.restaurantName = restaurantName;
  if (address) r.address = address;
  if (phone) r.phone = phone;
  if (photoUrl) r.photoUrl = photoUrl;
  if (lat != null) r.lat = lat;
  if (lng != null) r.lng = lng;
  res.json({
    id: r.id, restaurantName: r.restaurantName, ownerName: r.ownerName,
    address: r.address, phone: r.phone, email: r.email,
    photoUrl: r.photoUrl, lat: r.lat, lng: r.lng, status: r.status,
    rating: r.rating, totalOrders: r.totalOrders, balance: r.balance, createdAt: r.createdAt,
  });
});

router.patch("/restaurants/me/bank", authMiddleware as any, requireRole("restaurant") as any, (req: AuthRequest, res) => {
  const r = restaurants.find(x => x.id === req.userId);
  if (!r) { res.status(404).json({ error: "Not found" }); return; }
  const { bankName, bankAccountNumber, accountName } = req.body;
  r.bankName = bankName;
  r.bankAccountNumber = bankAccountNumber;
  r.accountName = accountName;
  res.json({
    id: r.id, restaurantName: r.restaurantName, ownerName: r.ownerName,
    address: r.address, phone: r.phone, email: r.email,
    photoUrl: r.photoUrl, lat: r.lat, lng: r.lng, status: r.status,
    rating: r.rating, totalOrders: r.totalOrders,
    bankName: r.bankName, bankAccountNumber: r.bankAccountNumber, balance: r.balance, createdAt: r.createdAt,
  });
});

router.get("/restaurants/me/earnings", authMiddleware as any, requireRole("restaurant") as any, (req: AuthRequest, res) => {
  const period = (req.query.period as string) || "daily";
  const r = restaurants.find(x => x.id === req.userId);
  if (!r) { res.status(404).json({ error: "Not found" }); return; }
  const myOrders = orders.filter(o => o.restaurantId === req.userId && o.status === "delivered");
  const now = new Date();
  const filtered = myOrders.filter(o => {
    const d = new Date(o.createdAt);
    if (period === "daily") return d.toDateString() === now.toDateString();
    if (period === "weekly") return (now.getTime() - d.getTime()) < 7 * 86400000;
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });
  const totalEarnings = filtered.reduce((s, o) => s + (o.totalAmount - o.platformFee), 0);
  const dailyBreakdown = buildBreakdown(myOrders, period);
  res.json({ totalEarnings, totalOrders: filtered.length, period, balance: r.balance, dailyBreakdown });
});

router.post("/restaurants/me/withdraw", authMiddleware as any, requireRole("restaurant") as any, (req: AuthRequest, res) => {
  const r = restaurants.find(x => x.id === req.userId);
  if (!r) { res.status(404).json({ error: "Not found" }); return; }
  const { amount } = req.body;
  if (amount > r.balance) {
    res.status(400).json({ error: "Insufficient balance" });
    return;
  }
  r.balance -= amount;
  transactions.push({ id: genId(), userId: r.id, userRole: "restaurant", type: "withdrawal", amount, orderId: null, createdAt: new Date().toISOString() });
  res.json({ success: true, amount, newBalance: r.balance, message: "โอนเงินสำเร็จ" });
});

function buildBreakdown(myOrders: typeof orders, period: string) {
  const map = new Map<string, { amount: number; orders: number }>();
  const now = new Date();
  const days = period === "daily" ? 1 : period === "weekly" ? 7 : 30;
  for (let i = 0; i < days; i++) {
    const d = new Date(now); d.setDate(d.getDate() - i);
    const key = d.toISOString().split("T")[0];
    map.set(key, { amount: 0, orders: 0 });
  }
  myOrders.forEach(o => {
    const key = o.createdAt.split("T")[0];
    if (map.has(key)) {
      const entry = map.get(key)!;
      entry.amount += o.totalAmount;
      entry.orders++;
    }
  });
  return Array.from(map.entries()).map(([date, v]) => ({ date, amount: v.amount, orders: v.orders })).reverse();
}

export { buildBreakdown };
export default router;
