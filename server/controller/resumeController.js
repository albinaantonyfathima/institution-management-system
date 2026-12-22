import fs from 'fs';
import path from 'path';
import Student from '../models/Student.js';
import { authenticatedUser } from '../middleware/authMiddleware.js';
import { resumeUploadDirectory } from '../middleware/resumeUpload.js';

async function resolveStudent(req, res) {
    const decoded = authenticatedUser(req, res);
    if (!decoded) return null;

    const student = await Student.findById(req.params.studentId).select('+resume');
    if (!student) {
        res.status(404).json({ message: 'Student not found' });
        return null;
    }

    if (decoded.role !== 'admin') {
        const ownedStudent = await findOwnedStudent(req, res);
        if (!ownedStudent) return null;
        if (student._id.toString() !== ownedStudent._id.toString()) {
            res.status(403).json({ message: 'You can only access your own resume' });
            return null;
        }
    }
    return student;
}

async function findOwnedStudent(req, res) {
    const decoded = authenticatedUser(req, res);
    if (!decoded) return null;

    let student = await Student.findOne({ userId: decoded.id });
    if (!student) {
        const User = (await import('../models/User.js')).default;
        const user = await User.findById(decoded.id).select('email');
        if (user?.email) {
            student = await Student.findOne({ email: user.email.toLowerCase().trim() });
        }
    }

    if (!student) {
        res.status(404).json({ message: 'No student profile is associated with this account' });
        return null;
    }
    return student;
}

export const uploadResume = async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ message: 'A PDF resume file is required' });
    }

    try {
        const student = await findOwnedStudent(req, res);
        if (!student) {
            fs.unlink(req.file.path, () => {});
            return;
        }

        const oldResume = student.resume?.fileName
            ? { ...student.resume.toObject ? student.resume.toObject() : student.resume }
            : null;

        const resume = {
            originalName: req.file.originalname,
            fileName: req.file.filename,
            filePath: path.join('uploads', 'resumes', req.file.filename),
            fileSize: req.file.size,
            mimeType: req.file.mimetype,
            uploadedAt: new Date()
        };

        student.resume = resume;
        await student.save();

        if (oldResume?.fileName && oldResume.fileName !== resume.fileName) {
            const oldPath = path.resolve(resumeUploadDirectory, path.basename(oldResume.fileName));
            if (fs.existsSync(oldPath)) {
                fs.unlink(oldPath, (error) => {
                    if (error) console.error('Unable to delete previous resume:', error.message);
                });
            }
        }

        res.status(201).json({
            message: 'Resume uploaded successfully',
            resume
        });
    } catch (error) {
        if (req.file?.path && fs.existsSync(req.file.path)) {
            fs.unlink(req.file.path, () => {});
        }
        console.error('Resume upload error:', error.message);
        res.status(500).json({ message: 'Unable to save the resume' });
    }
};

export const getResume = async (req, res) => {
    try {
        const student = await findOwnedStudent(req, res);
        if (!student) return;

        res.json({
            studentId: student._id,
            resume: student.resume?.fileName ? student.resume : null
        });
    } catch (error) {
        console.error('Get resume error:', error.message);
        res.status(500).json({ message: 'Unable to retrieve resume information' });
    }
};

function getAuthorizedStudentById(req, res) {
    return resolveStudent(req, res);
}

export const viewResume = async (req, res) => {
    try {
        const student = await getAuthorizedStudentById(req, res);
        if (!student) return;
        if (!student.resume?.fileName) {
            return res.status(404).json({ message: 'Resume not found' });
        }

        const filePath = path.resolve(resumeUploadDirectory, path.basename(student.resume.fileName));
        if (!fs.existsSync(filePath)) {
            return res.status(404).json({ message: 'Resume file is missing' });
        }

        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `inline; filename="${path.basename(student.resume.originalName || 'resume.pdf')}"`);
        return res.sendFile(filePath);
    } catch (error) {
        console.error('View resume error:', error.message);
        res.status(500).json({ message: 'Unable to view the resume' });
    }
};

export const downloadResume = async (req, res) => {
    try {
        const student = await getAuthorizedStudentById(req, res);
        if (!student) return;
        if (!student.resume?.fileName) {
            return res.status(404).json({ message: 'Resume not found' });
        }

        const filePath = path.resolve(resumeUploadDirectory, path.basename(student.resume.fileName));
        if (!fs.existsSync(filePath)) {
            return res.status(404).json({ message: 'Resume file is missing' });
        }

        return res.download(filePath, student.resume.originalName || 'resume.pdf');
    } catch (error) {
        console.error('Download resume error:', error.message);
        res.status(500).json({ message: 'Unable to download the resume' });
    }
};

export const deleteResume = async (req, res) => {
    try {
        const student = await findOwnedStudent(req, res);
        if (!student) return;
        if (!student.resume?.fileName) {
            return res.status(404).json({ message: 'Resume not found' });
        }

        const fileName = path.basename(student.resume.fileName);
        const filePath = path.resolve(resumeUploadDirectory, fileName);
        student.resume = undefined;
        await student.save();

        if (fs.existsSync(filePath)) {
            fs.unlink(filePath, (error) => {
                if (error) console.error('Resume deletion error:', error.message);
            });
        }

        res.json({ message: 'Resume deleted successfully' });
    } catch (error) {
        console.error('Delete resume error:', error.message);
        res.status(500).json({ message: 'Unable to delete the resume' });
    }
};
