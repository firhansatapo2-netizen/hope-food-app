import { Router } from "express";
import { menuItems, genId } from "../store.js";
import { authMiddleware, requireRole, AuthRequest } from "../middlewares/auth.js";

const router = Router();

router.get("/restaurants/:restaurantId/menu", (req, res) => {
  const id = parseInt(req.params.restaurantId);
  res.json(menuItems.filter(m => m.restaurantId === id && m.available));
});

router.get("/restaurants/me/menu", authMiddleware as any, requireRole("restaurant") as any, (req: AuthRequest, res) => {
  res.json(menuItems.filter(m => m.restaurantId === req.userId));
});

router.post("/restaurants/me/menu", authMiddleware as any, requireRole("restaurant") as any, (req: AuthRequest, res) => {
  const { name, description, price, imageUrl, category } = req.body;
  const item = {
    id: genId(),
    restaurantId: req.userId!,
    name, description: description || null,
    price, imageUrl: imageUrl || null,
    category: category || null,
    available: true,
  };
  menuItems.push(item);
  res.status(201).json(item);
});

router.patch("/restaurants/me/menu/:id", authMiddleware as any, requireRole("restaurant") as any, (req: AuthRequest, res) => {
  const id = parseInt(req.params.id);
  const item = menuItems.find(m => m.id === id && m.restaurantId === req.userId);
  if (!item) { res.status(404).json({ error: "Not found" }); return; }
  const { name, description, price, imageUrl, category, available } = req.body;
  if (name != null) item.name = name;
  if (description != null) item.description = description;
  if (price != null) item.price = price;
  if (imageUrl != null) item.imageUrl = imageUrl;
  if (category != null) item.category = category;
  if (available != null) item.available = available;
  res.json(item);
});

router.delete("/restaurants/me/menu/:id", authMiddleware as any, requireRole("restaurant") as any, (req: AuthRequest, res) => {
  const id = parseInt(req.params.id);
  const idx = menuItems.findIndex(m => m.id === id && m.restaurantId === req.userId);
  if (idx === -1) { res.status(404).json({ error: "Not found" }); return; }
  menuItems.splice(idx, 1);
  res.status(204).send();
});

export default router;
