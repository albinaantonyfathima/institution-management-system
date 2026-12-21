
import Staff from "../models/Staff.js";
import jwt from "jsonwebtoken";

function authenticatedUser(req, res) {
    const token = req.cookies?.token;
    if (!token) {
        res.status(401).json({ message: "Authentication required" });
        return null;
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        if (!["user", "admin"].includes(decoded.role)) {
            res.status(403).json({ message: "You do not have permission to perform this operation" });
            return null;
        }
        return decoded;
    } catch (error) {
        res.status(401).json({ message: "Invalid or expired authentication token" });
        return null;
    }
}

export const createStaff = async (req, res) => {
    if (!authenticatedUser(req, res)) return;
    try {
        const staff = await Staff.create(req.body);
        res.status(201).json(staff);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};

export const getStaff = async (req, res) => {
    if (!authenticatedUser(req, res)) return;
    try {
        const staff = await Staff.find();
        res.json(staff);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const getStaffById = async (req, res) => {
    if (!authenticatedUser(req, res)) return;
    try {
        const staff = await Staff.findById(req.params.id);

        if (!staff) {
            return res.status(404).json({
                message: "Staff not found"
            });
        }

        res.json(staff);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};

export const updateStaff = async (req, res) => {
    if (!authenticatedUser(req, res)) return;
    try {
        const staff = await Staff.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!staff) {
            return res.status(404).json({
                message: "Staff not found"
            });
        }

        res.json(staff);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};

export const deleteStaff = async (req, res) => {
    if (!authenticatedUser(req, res)) return;
    try {
        const staff = await Staff.findByIdAndDelete(req.params.id);

        if (!staff) {
            return res.status(404).json({
                message: "Staff not found"
            });
        }

        res.json({ message: "Staff deleted" });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};
