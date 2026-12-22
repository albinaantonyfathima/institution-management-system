import express from 'express';
import multer from 'multer';
import { resumeUpload } from '../middleware/resumeUpload.js';
import {
    uploadResume,
    getResume,
    viewResume,
    downloadResume,
    deleteResume
} from '../controller/resumeController.js';

const router = express.Router();

router.post('/me', resumeUpload.single('resume'), uploadResume);
router.get('/me', getResume);
router.get('/:studentId/view', viewResume);
router.get('/:studentId/download', downloadResume);
router.delete('/me', deleteResume);

router.use((error, req, res, next) => {
    if (error instanceof multer.MulterError) {
        if (error.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({ message: 'Resume size must be 5 MB or less' });
        }
        if (error.code === 'LIMIT_UNEXPECTED_FILE') {
            return res.status(400).json({ message: 'Only PDF files are allowed' });
        }
        return res.status(400).json({ message: error.message });
    }
    if (error) {
        return res.status(400).json({ message: error.message });
    }
    next();
});

export default router;
