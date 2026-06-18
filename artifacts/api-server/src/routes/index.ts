import { Router, type IRouter } from "express";
import healthRouter from "./health.js";
import authRouter from "./auth.js";
import adminRouter from "./admin.js";
import restaurantRouter from "./restaurant.js";
import menuRouter from "./menu.js";
import ordersRouter from "./orders.js";
import riderRouter from "./rider.js";
import customerRouter from "./customer.js";
import claimsRouter from "./claims.js";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(adminRouter);
router.use(restaurantRouter);
router.use(menuRouter);
router.use(ordersRouter);
router.use(riderRouter);
router.use(customerRouter);
router.use(claimsRouter);

export default router;
