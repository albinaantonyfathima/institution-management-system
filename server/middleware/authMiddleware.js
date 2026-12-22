import jwt from 'jsonwebtoken';

export function authenticatedUser(req, res) {
    const token = req.cookies?.token;
    if (!token) {
        res.status(401).json({ message: 'Authentication required' });
        return null;
    }

    try {
        if (!process.env.JWT_SECRET) {
            res.status(500).json({ message: 'Authentication is not configured' });
            return null;
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        if (!['user', 'admin'].includes(decoded.role)) {
            res.status(403).json({ message: 'You do not have permission to perform this operation' });
            return null;
        }
        return decoded;
    } catch (error) {
        res.status(401).json({ message: 'Invalid or expired authentication token' });
        return null;
    }
}
