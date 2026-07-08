import express from "express";
import {
  createLeave,
  decideLeave,
  getLeaves,
  hrUpdateLeave,
  updateLeaveByEmployee
} from "../controllers/leaveController.js";
import { protect, requireRole } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.route("/").get(getLeaves).post(requireRole("employee"), createLeave);
router.put("/:id", requireRole("employee"), updateLeaveByEmployee);
router.patch("/:id/decision", requireRole("hr"), decideLeave);
router.patch("/:id/hr-update", requireRole("hr"), hrUpdateLeave);

export default router;
