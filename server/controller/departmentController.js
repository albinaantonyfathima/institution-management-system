import Department from "../models/Department.js";
import jwt from "jsonwebtoken";

export const createDepartment = async (req, res) => {
    const token = req.cookies?.token;
    if (!token) {
        return res.status(401).json({ message: "Authentication required" });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        if (!["user", "admin"].includes(decoded.role)) {
            return res.status(403).json({ message: "You do not have permission to perform this operation" });
        }
    } catch (error) {
        return res.status(401).json({ message: "Invalid or expired authentication token" });
    }

    try {
        const department = new Department(req.body);
        await department.save();

        res.status(201).json({
            message: "Department created successfully",
            data: department
        });
    }
    catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};