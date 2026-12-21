import express from "express";

import {
    createDepartment
} from "../controller/departmentController.js";

const router = express.Router();

// Create Department
router.post("/", createDepartment);

export default router;