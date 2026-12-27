import express from "express";

import Roles from "../constants/roles.js";

import {
  blockUserForAdmin,
  changeMyPassword,
  getAllUsersForAdmin,
  getMyProfile,
  getUserByIdForAdmin,
  unblockUserForAdmin,
  updateMyProfile,
  deleteMyAvatar,
  uploadMyAvatar,
} from "../controllers/user.controller.js";

import {
  authorizeRoles,
  protect,
  rejectDemoAccount,
  rejectDemoAdminWrite,
} from "../middlewares/auth.middleware.js";

import validateRequest from "../middlewares/validateRequest.js";
import asyncHandler from "../utils/asyncHandler.js";

import {
  validateChangePassword,
  validateUpdateProfile,
} from "../validators/user.validator.js";

import { uploadUserAvatar } from "../middlewares/upload.middleware.js";

const router = express.Router();

router.get(
  "/admin",
  protect,
  authorizeRoles(Roles.ADMIN),
  asyncHandler(getAllUsersForAdmin),
);

router.get(
  "/admin/:userId",
  protect,
  authorizeRoles(Roles.ADMIN),
  asyncHandler(getUserByIdForAdmin),
);

router.put(
  "/admin/:userId/block",
  protect,
  authorizeRoles(Roles.ADMIN),
  rejectDemoAdminWrite,
  asyncHandler(blockUserForAdmin),
);

router.put(
  "/admin/:userId/unblock",
  protect,
  authorizeRoles(Roles.ADMIN),
  rejectDemoAdminWrite,
  asyncHandler(unblockUserForAdmin),
);

router.post(
  "/avatar",
  protect,
  rejectDemoAccount,
  uploadUserAvatar.single("avatar"),
  asyncHandler(uploadMyAvatar),
);

router.delete("/avatar", protect, rejectDemoAccount, asyncHandler(deleteMyAvatar));

router
  .route("/profile")
  .get(protect, asyncHandler(getMyProfile))
  .put(
    protect,
    rejectDemoAccount,
    validateRequest(validateUpdateProfile),
    asyncHandler(updateMyProfile),
  );

router.put(
  "/change-password",
  protect,
  rejectDemoAccount,
  validateRequest(validateChangePassword),
  asyncHandler(changeMyPassword),
);

export default router;
