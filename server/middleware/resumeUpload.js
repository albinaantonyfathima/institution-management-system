import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import multer from 'multer';

export const resumeUploadDirectory = path.resolve(process.cwd(), 'uploads', 'resumes');

if (!fs.existsSync(resumeUploadDirectory)) {
    fs.mkdirSync(resumeUploadDirectory, { recursive: true });
}

const storage = multer.diskStorage({
    destination(req, file, callback) {
        callback(null, resumeUploadDirectory);
    },
    filename(req, file, callback) {
        const extension = path.extname(file.originalname).toLowerCase();
        const uniqueName = `resume-${crypto.randomBytes(16).toString('hex')}${extension}`;
        callback(null, uniqueName);
    }
});

const fileFilter = (req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    if (file.mimetype !== 'application/pdf' || extension !== '.pdf') {
        return callback(new multer.MulterError('LIMIT_UNEXPECTED_FILE', 'Only PDF files are allowed'));
    }
    callback(null, true);
};

export const resumeUpload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024
    }
});
