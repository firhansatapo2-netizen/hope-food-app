import { Request, Response, NextFunction } from "express";
import { tokens } from "../store.js";

export interface AuthRequest extends Request {
  userId?: number;
  role?: string;
}

export function authMiddleware(req: AuthRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const token = authHeader.slice(7);
  const session = tokens.get(token);
  if (!session) {
    res.status(401).json({ error: "Invalid token" });
    return;
  }
  req.userId = session.userId;
  req.role = session.role;
  next();
}

export function requireRole(...roles: string[]) {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.role || !roles.includes(req.role)) {
      res.status(403).json({ error: "Forbidden" });
      return;
    }
    next();
  };
}
