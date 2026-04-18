import jwt from 'jsonwebtoken';

export const authMiddleware = (req, res, next) => {
  try {
    // Get token from header
    const authHeader = req.header('Authorization');
    
    if (!authHeader) {
      console.log('No authorization header provided');
      return res.status(401).json({ error: 'No token provided' });
    }
    
    // Remove 'Bearer ' prefix
    const token = authHeader.replace('Bearer ', '');
    
    if (!token) {
      console.log('No token after Bearer');
      return res.status(401).json({ error: 'No token provided' });
    }
    
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secretkey');
    
    // Add userId to request object
    req.userId = decoded.userId;
    
    console.log('Auth middleware successful for user:', req.userId);
    next();
  } catch (error) {
    console.error('Auth middleware error:', error.message);
    
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ error: 'Invalid token' });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token expired' });
    }
    
    res.status(401).json({ error: 'Authentication failed' });
  }
};