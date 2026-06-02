const jwt = require('jsonwebtoken');

const protect = async (req, res, next) => {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            token = req.headers.authorization.split(' ')[1];
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            
            // In a real microservices environment, we might call the Auth service
            // to get full user details, but for now we'll just attach the decoded info
            req.user = decoded;
            
            // We need the role for admin checks, so we might need a more complex token
            // or a call to the auth service. For Task 2, the token already includes the user ID.
            // Let's assume the token includes the role for simplicity in this REST demo.
            // If not, we'd need to fetch user from Auth Service.
            
            next();
        } catch (error) {
            console.error(error);
            res.status(401).json({ message: 'Not authorized, token failed' });
        }
    }

    if (!token) {
        res.status(401).json({ message: 'Not authorized, no token' });
    }
};

const adminOnly = (req, res, next) => {
    // Note: The token should contain the role or we fetch it.
    // I'll update the Auth Service token generation to include 'role'.
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        res.status(403).json({ message: 'Not authorized as an admin' });
    }
};

module.exports = { protect, adminOnly };
