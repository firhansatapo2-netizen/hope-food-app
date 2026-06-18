import { Router } from "express";
import { riders, restaurants, orders, claims, customers, genId } from "../store.js";
import { authMiddleware, requireRole, AuthRequest } from "../middlewares/auth.js";

const router = Router();
router.use(authMiddleware as any);
router.use(requireRole("admin") as any);

router.get("/admin/riders", (req: AuthRequest, res) => {
  const { status } = req.query;
  let list = riders;
  if (status && typeof status === "string") {
    list = riders.filter(r => r.status === status);
  }
  res.json(list.map(r => ({
    id: r.id, name: r.name, phone: r.phone, email: r.email,
    licensePlate: r.licensePlate, idCardUrl: r.idCardUrl,
    profilePhotoUrl: r.profilePhotoUrl, facePhotoUrl: r.facePhotoUrl,
    status: r.status, rating: r.rating, totalDeliveries: r.totalDeliveries,
    bankName: r.bankName, bankAccountNumber: r.bankAccountNumber,
    balance: r.balance, isOnline: r.isOnline, currentLat: r.currentLat,
    currentLng: r.currentLng, createdAt: r.createdAt,
  })));
});

router.patch("/admin/riders/:id/approve", (req: AuthRequest, res) => {
  const id = parseInt(req.params.id);
  const rider = riders.find(r => r.id === id);
  if (!rider) { res.status(404).json({ error: "Rider not found" }); return; }
  const { status, reason } = req.body;
  rider.status = status;
  res.json({
    id: rider.id, name: rider.name, phone: rider.phone, email: rider.email,
    licensePlate: rider.licensePlate, status: rider.status,
    rating: rider.rating, totalDeliveries: rider.totalDeliveries,
    bankName: rider.bankName, bankAccountNumber: rider.bankAccountNumber,
    balance: rider.balance, isOnline: rider.isOnline,
    currentLat: rider.currentLat, currentLng: rider.currentLng,
    createdAt: rider.createdAt,
  });
});

router.get("/admin/restaurants", (req: AuthRequest, res) => {
  const { status } = req.query;
  let list = restaurants;
  if (status && typeof status === "string") {
    list = restaurants.filter(r => r.status === status);
  }
  res.json(list.map(r => ({
    id: r.id, restaurantName: r.restaurantName, ownerName: r.ownerName,
    address: r.address, phone: r.phone, email: r.email,
    photoUrl: r.photoUrl, lat: r.lat, lng: r.lng,
    status: r.status, rating: r.rating, totalOrders: r.totalOrders,
    bankName: r.bankName, bankAccountNumber: r.bankAccountNumber,
    balance: r.balance, createdAt: r.createdAt,
  })));
});

router.patch("/admin/restaurants/:id/approve", (req: AuthRequest, res) => {
  const id = parseInt(req.params.id);
  const restaurant = restaurants.find(r => r.id === id);
  if (!restaurant) { res.status(404).json({ error: "Restaurant not found" }); return; }
  const { status } = req.body;
  restaurant.status = status;
  res.json({
    id: restaurant.id, restaurantName: restaurant.restaurantName,
    ownerName: restaurant.ownerName, address: restaurant.address,
    phone: restaurant.phone, email: restaurant.email,
    photoUrl: restaurant.photoUrl, lat: restaurant.lat, lng: restaurant.lng,
    status: restaurant.status, rating: restaurant.rating,
    totalOrders: restaurant.totalOrders, balance: restaurant.balance,
    createdAt: restaurant.createdAt,
  });
});

router.get("/admin/stats", (req: AuthRequest, res) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayOrders = orders.filter(o => new Date(o.createdAt) >= today);
  const todayRevenue = todayOrders.reduce((sum, o) => sum + o.platformFee, 0);
  const totalRevenue = orders.reduce((sum, o) => sum + o.platformFee, 0);
  res.json({
    totalOrders: orders.length,
    totalRestaurants: restaurants.filter(r => r.status === "approved").length,
    totalRiders: riders.filter(r => r.status === "approved").length,
    totalCustomers: customers.length,
    pendingRestaurants: restaurants.filter(r => r.status === "pending").length,
    pendingRiders: riders.filter(r => r.status === "pending").length,
    todayRevenue,
    totalRevenue,
  });
});

router.get("/admin/orders", (req: AuthRequest, res) => {
  const { status } = req.query;
  let list = orders;
  if (status && typeof status === "string") {
    list = orders.filter(o => o.status === status);
  }
  res.json(list.map(o => enrichOrder(o)));
});

router.get("/admin/claims", (req: AuthRequest, res) => {
  res.json(claims);
});

router.patch("/admin/claims/:id/resolve", (req: AuthRequest, res) => {
  const id = parseInt(req.params.id);
  const claim = claims.find(c => c.id === id);
  if (!claim) { res.status(404).json({ error: "Not found" }); return; }
  const { status, resolution } = req.body;
  claim.status = status;
  claim.resolution = resolution;
  res.json(claim);
});

function enrichOrder(o: (typeof orders)[0]) {
  const restaurant = restaurants.find(r => r.id === o.restaurantId);
  const rider = o.riderId ? riders.find(r => r.id === o.riderId) : null;
  const customer = customers.find(c => c.id === o.customerId);
  return {
    ...o,
    restaurantName: restaurant?.restaurantName,
    restaurantPhotoUrl: restaurant?.photoUrl,
    restaurantLat: restaurant?.lat,
    restaurantLng: restaurant?.lng,
    riderName: rider?.name,
    riderPhone: rider?.phone,
    customerName: customer?.name,
    customerPhone: customer?.phone,
  };
}

export default router;
