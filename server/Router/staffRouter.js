import express from "express";

import {
    createStaff,
    getStaff,
    getStaffById,
    updateStaff,
    deleteStaff
} from "../controller/staffController.js";

const router = express.Router();

// Create Staff
router.post("/", createStaff);

// Get All Staff
router.get("/", getStaff);

// Get Staff By ID
router.get("/:id", getStaffById);

// Update Staff
router.put("/:id", updateStaff);

// Delete Staff
router.delete("/:id", deleteStaff);

export default router;