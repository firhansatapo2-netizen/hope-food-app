import { Router } from "express";
import { claims, genId } from "../store.js";
import { authMiddleware, AuthRequest } from "../middlewares/auth.js";

const router = Router();
router.use(authMiddleware as any);

router.post("/claims", (req: AuthRequest, res) => {
  const { orderId, type, description, evidenceUrl } = req.body;
  const claim = {
    id: genId(),
    orderId: orderId || null,
    claimantId: req.userId!,
    claimantRole: req.role as "rider" | "restaurant" | "customer",
    type,
    description,
    evidenceUrl: evidenceUrl || null,
    status: "pending" as const,
    resolution: null,
    createdAt: new Date().toISOString(),
  };
  claims.push(claim);
  res.status(201).json(claim);
});

router.get("/claims", (req: AuthRequest, res) => {
  const myClaims = claims.filter(c => c.claimantId === req.userId);
  res.json(myClaims);
});

export default router;
