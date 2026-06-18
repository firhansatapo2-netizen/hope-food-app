import { Router } from "express";
import { orders, menuItems, restaurants, riders, customers, transactions, genId, Order } from "../store.js";
import { authMiddleware, AuthRequest } from "../middlewares/auth.js";

const router = Router();
router.use(authMiddleware as any);

function enrichOrder(o: Order) {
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
    customerName: customer?.name ?? o.customerName,
    customerPhone: customer?.phone ?? o.customerPhone,
  };
}

router.post("/orders", (req: AuthRequest, res) => {
  if (req.role !== "customer") { res.status(403).json({ error: "Customers only" }); return; }
  const { restaurantId, items, paymentMethod, deliveryAddress, deliveryLat, deliveryLng, customerName, customerPhone, noteToRider, noteToRestaurant } = req.body;
  const restaurant = restaurants.find(r => r.id === restaurantId);
  if (!restaurant) { res.status(404).json({ error: "Restaurant not found" }); return; }
  const orderItems = items.map((item: { menuItemId: number; quantity: number }) => {
    const mi = menuItems.find(m => m.id === item.menuItemId);
    if (!mi) throw new Error("Menu item not found");
    return { menuItemId: mi.id, name: mi.name, quantity: item.quantity, price: mi.price };
  });
  const subtotal = orderItems.reduce((s: number, i: { price: number; quantity: number }) => s + i.price * i.quantity, 0);
  const deliveryFee = 30;
  const platformFee = Math.round(subtotal * 0.1);
  const totalAmount = subtotal + deliveryFee;
  const order: Order = {
    id: genId(),
    customerId: req.userId!,
    restaurantId,
    riderId: null,
    status: "pending",
    paymentMethod,
    totalAmount,
    deliveryFee,
    platformFee,
    deliveryAddress,
    deliveryLat,
    deliveryLng,
    customerName: customerName || null,
    customerPhone: customerPhone || null,
    noteToRider: noteToRider || null,
    noteToRestaurant: noteToRestaurant || null,
    items: orderItems,
    createdAt: new Date().toISOString(),
    updatedAt: null,
  };
  orders.push(order);
  res.status(201).json(enrichOrder(order));
});

router.get("/orders", (req: AuthRequest, res) => {
  const { role, status } = req.query;
  let list: Order[] = [];
  const userRole = (role as string) || req.role;
  if (userRole === "customer") list = orders.filter(o => o.customerId === req.userId);
  else if (userRole === "restaurant") list = orders.filter(o => o.restaurantId === req.userId);
  else if (userRole === "rider") list = orders.filter(o => o.riderId === req.userId);
  else list = orders;
  if (status) list = list.filter(o => o.status === status);
  res.json(list.map(enrichOrder));
});

router.get("/orders/:id", (req: AuthRequest, res) => {
  const id = parseInt(req.params.id);
  const order = orders.find(o => o.id === id);
  if (!order) { res.status(404).json({ error: "Not found" }); return; }
  res.json(enrichOrder(order));
});

router.patch("/orders/:id/accept", (req: AuthRequest, res) => {
  const order = orders.find(o => o.id === parseInt(req.params.id));
  if (!order) { res.status(404).json({ error: "Not found" }); return; }
  if (order.restaurantId !== req.userId) { res.status(403).json({ error: "Forbidden" }); return; }
  order.status = "accepted";
  order.updatedAt = new Date().toISOString();
  res.json(enrichOrder(order));
});

router.patch("/orders/:id/preparing", (req: AuthRequest, res) => {
  const order = orders.find(o => o.id === parseInt(req.params.id));
  if (!order) { res.status(404).json({ error: "Not found" }); return; }
  if (order.restaurantId !== req.userId) { res.status(403).json({ error: "Forbidden" }); return; }
  order.status = "preparing";
  order.updatedAt = new Date().toISOString();
  res.json(enrichOrder(order));
});

router.patch("/orders/:id/call-rider", (req: AuthRequest, res) => {
  const order = orders.find(o => o.id === parseInt(req.params.id));
  if (!order) { res.status(404).json({ error: "Not found" }); return; }
  if (order.restaurantId !== req.userId) { res.status(403).json({ error: "Forbidden" }); return; }
  order.status = "calling_rider";
  order.updatedAt = new Date().toISOString();
  res.json(enrichOrder(order));
});

router.patch("/orders/:id/pickup", (req: AuthRequest, res) => {
  const order = orders.find(o => o.id === parseInt(req.params.id));
  if (!order) { res.status(404).json({ error: "Not found" }); return; }
  if (order.riderId !== req.userId) { res.status(403).json({ error: "Forbidden" }); return; }
  order.status = "picked_up";
  order.updatedAt = new Date().toISOString();
  res.json(enrichOrder(order));
});

router.patch("/orders/:id/deliver", (req: AuthRequest, res) => {
  const order = orders.find(o => o.id === parseInt(req.params.id));
  if (!order) { res.status(404).json({ error: "Not found" }); return; }
  if (order.riderId !== req.userId) { res.status(403).json({ error: "Forbidden" }); return; }
  order.status = "delivered";
  order.updatedAt = new Date().toISOString();
  const restaurant = restaurants.find(r => r.id === order.restaurantId);
  const rider = riders.find(r => r.id === order.riderId);
  if (restaurant) {
    restaurant.balance += order.totalAmount - order.platformFee - order.deliveryFee;
    restaurant.totalOrders++;
    transactions.push({ id: genId(), userId: restaurant.id, userRole: "restaurant", type: "earning", amount: order.totalAmount - order.platformFee - order.deliveryFee, orderId: order.id, createdAt: new Date().toISOString() });
  }
  if (rider) {
    rider.balance += order.deliveryFee;
    rider.totalDeliveries++;
    transactions.push({ id: genId(), userId: rider.id, userRole: "rider", type: "earning", amount: order.deliveryFee, orderId: order.id, createdAt: new Date().toISOString() });
  }
  res.json(enrichOrder(order));
});

router.patch("/orders/:id/cancel", (req: AuthRequest, res) => {
  const order = orders.find(o => o.id === parseInt(req.params.id));
  if (!order) { res.status(404).json({ error: "Not found" }); return; }
  order.status = "cancelled";
  order.updatedAt = new Date().toISOString();
  res.json(enrichOrder(order));
});

export default router;
