import { Router } from "express";
import { customers, riders, restaurants, tokens, genId } from "../store.js";

const router = Router();

router.post("/auth/login", (req, res) => {
  const { email, password, role } = req.body;
  let userId: number | null = null;

  if (role === "admin") {
    if (email === "admin@hope.com" && password === "admin123") {
      userId = 0;
    }
  } else if (role === "customer") {
    const c = customers.find(x => x.email === email && x.password === password);
    if (c) userId = c.id;
  } else if (role === "rider") {
    const r = riders.find(x => x.email === email && x.password === password);
    if (r) {
      userId = r.id;
      const token = `${role}_${userId}_${Date.now()}`;
      tokens.set(token, { role, userId });
      res.json({ token, role, userId, status: r.status });
      return;
    }
  } else if (role === "restaurant") {
    const r = restaurants.find(x => x.email === email && x.password === password);
    if (r) {
      userId = r.id;
      const token = `${role}_${userId}_${Date.now()}`;
      tokens.set(token, { role, userId });
      res.json({ token, role, userId, status: r.status });
      return;
    }
  }

  if (userId === null) {
    res.status(401).json({ error: "Invalid credentials" });
    return;
  }

  const token = `${role}_${userId}_${Date.now()}`;
  tokens.set(token, { role, userId });
  res.json({ token, role, userId, status: "approved" });
});

router.post("/auth/register/customer", (req, res) => {
  const { email, password, name, phone } = req.body;
  if (customers.find(c => c.email === email)) {
    res.status(400).json({ error: "Email already registered" });
    return;
  }
  const id = genId();
  const customer = {
    id,
    name,
    email,
    password,
    phone,
    profilePhotoUrl: null,
    defaultAddress: null,
    defaultLat: null,
    defaultLng: null,
    createdAt: new Date().toISOString(),
  };
  customers.push(customer);
  const token = `customer_${id}_${Date.now()}`;
  tokens.set(token, { role: "customer", userId: id });
  res.status(201).json({ token, role: "customer", userId: id, status: "approved" });
});

router.post("/auth/register/rider", (req, res) => {
  const { email, password, name, phone, licensePlate, idCardUrl, profilePhotoUrl, facePhotoUrl, bankName, bankAccountNumber } = req.body;
  if (riders.find(r => r.email === email)) {
    res.status(400).json({ error: "Email already registered" });
    return;
  }
  const id = genId();
  const rider = {
    id,
    name,
    email,
    password,
    phone,
    licensePlate,
    idCardUrl: idCardUrl || null,
    profilePhotoUrl: profilePhotoUrl || null,
    facePhotoUrl: facePhotoUrl || null,
    status: "pending" as const,
    rating: 0,
    totalDeliveries: 0,
    bankName: bankName || null,
    bankAccountNumber: bankAccountNumber || null,
    accountName: null,
    balance: 0,
    isOnline: false,
    currentLat: null,
    currentLng: null,
    createdAt: new Date().toISOString(),
  };
  riders.push(rider);
  const token = `rider_${id}_${Date.now()}`;
  tokens.set(token, { role: "rider", userId: id });
  res.status(201).json({ token, role: "rider", userId: id, status: "pending" });
});

router.post("/auth/register/restaurant", (req, res) => {
  const { email, password, ownerName, restaurantName, address, phone, photoUrl, lat, lng } = req.body;
  if (restaurants.find(r => r.email === email)) {
    res.status(400).json({ error: "Email already registered" });
    return;
  }
  const id = genId();
  const restaurant = {
    id,
    email,
    password,
    ownerName,
    restaurantName,
    address,
    phone,
    photoUrl: photoUrl || null,
    lat: lat || null,
    lng: lng || null,
    status: "pending" as const,
    rating: 0,
    totalOrders: 0,
    bankName: null,
    bankAccountNumber: null,
    accountName: null,
    balance: 0,
    createdAt: new Date().toISOString(),
  };
  restaurants.push(restaurant);
  const token = `restaurant_${id}_${Date.now()}`;
  tokens.set(token, { role: "restaurant", userId: id });
  res.status(201).json({ token, role: "restaurant", userId: id, status: "pending" });
});

export default router;
