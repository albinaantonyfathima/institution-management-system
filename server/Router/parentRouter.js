import express from "express";

import {
    createParents
} from "../controller/parentController.js";

const router = express.Router();

// Create Parent
router.post("/", createParents);

export default router;