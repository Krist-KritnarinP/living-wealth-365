import { Router } from "express";
import { authenticateUser, requireAdmin } from "../middleware/auth.js";
import { overviewRouter } from "./adminInsights/overviewRoutes.js";
import { membersRouter } from "./adminInsights/membersRoutes.js";
import { securityRouter } from "./adminInsights/securityRoutes.js";

export const adminInsightsRouter = Router();

// ทุกเส้นทางต้องเป็น Admin เท่านั้น
adminInsightsRouter.use(authenticateUser, requireAdmin);

adminInsightsRouter.use(overviewRouter);
adminInsightsRouter.use(membersRouter);
adminInsightsRouter.use(securityRouter);
