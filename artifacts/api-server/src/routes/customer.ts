import { Router } from "express";
import { customers, orders, reviews, genId, restaurants, riders } from "../store.js";
import { authMiddleware, requireRole, AuthRequest } from "../middlewares/auth.js";

const router = Router();
router.use(authMiddleware as any);

router.get("/customer/me", requireRole("customer") as any, (req: AuthRequest, res) => {
  const c = customers.find(x => x.id === req.userId);
  if (!c) { res.status(404).json({ error: "Not found" }); return; }
  res.json({ ...c, password: undefined });
});

router.patch("/customer/me", requireRole("customer") as any, (req: AuthRequest, res) => {
  const c = customers.find(x => x.id === req.userId);
  if (!c) { res.status(404).json({ error: "Not found" }); return; }
  const { name, phone, profilePhotoUrl, defaultAddress, defaultLat, defaultLng } = req.body;
  if (name != null) c.name = name;
  if (phone != null) c.phone = phone;
  if (profilePhotoUrl != null) c.profilePhotoUrl = profilePhotoUrl;
  if (defaultAddress != null) c.defaultAddress = defaultAddress;
  if (defaultLat != null) c.defaultLat = defaultLat;
  if (defaultLng != null) c.defaultLng = defaultLng;
  res.json({ ...c, password: undefined });
});

router.get("/customer/orders", requireRole("customer") as any, (req: AuthRequest, res) => {
  const myOrders = orders.filter(o => o.customerId === req.userId);
  res.json(myOrders.map(o => {
    const r = restaurants.find(x => x.id === o.restaurantId);
    const rider = o.riderId ? riders.find(x => x.id === o.riderId) : null;
    return { ...o, restaurantName: r?.restaurantName, restaurantPhotoUrl: r?.photoUrl, riderName: rider?.name, riderPhone: rider?.phone };
  }));
});

router.post("/customer/orders/:id/review", requireRole("customer") as any, (req: AuthRequest, res) => {
  const orderId = parseInt(req.params.id);
  const order = orders.find(o => o.id === orderId && o.customerId === req.userId);
  if (!order) { res.status(404).json({ error: "Not found" }); return; }
  const { rating, comment, riderRating, riderComment } = req.body;
  const c = customers.find(x => x.id === req.userId);
  const review = {
    id: genId(),
    orderId,
    customerId: req.userId!,
    riderId: order.riderId,
    restaurantId: order.restaurantId,
    rating,
    comment: comment || null,
    customerName: c?.name || null,
    createdAt: new Date().toISOString(),
  };
  reviews.push(review);
  if (riderRating && order.riderId) {
    const rider = riders.find(r => r.id === order.riderId);
    if (rider) {
      const riderReviews = reviews.filter(r => r.riderId === rider.id);
      rider.rating = (riderReviews.reduce((s, r) => s + r.rating, 0) + riderRating) / (riderReviews.length + 1);
    }
  }
  res.status(201).json(review);
});

export default router;
