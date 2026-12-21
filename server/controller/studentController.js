
import Student from "../models/Student.js";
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

export const createStudent = async (req, res) => {
    if (!authenticatedUser(req, res)) return;
    try {
        const student = await Student.create(req.body);
        res.status(201).json(student);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};

export const getStudents = async (req, res) => {
    if (!authenticatedUser(req, res)) return;
    try {
        const students = await Student.find();
        res.json(students);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const getStudentById = async (req, res) => {
    if (!authenticatedUser(req, res)) return;
    try {
        const student = await Student.findById(req.params.id);

        if (!student) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        res.json(student);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};

export const updateStudent = async (req, res) => {
    if (!authenticatedUser(req, res)) return;
    try {
        const student = await Student.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!student) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        res.json(student);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};

export const deleteStudent = async (req, res) => {
    if (!authenticatedUser(req, res)) return;
    try {
        const student = await Student.findByIdAndDelete(req.params.id);

        if (!student) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        res.json({ message: "Student deleted" });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};
