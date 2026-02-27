/**
 * RBAC middleware factory.
 * Usage: authorize(['Admin', 'Editor'])
 * Returns an Express middleware that checks req.user.role.
 */
const authorize = (allowedRoles = []) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ message: 'Unauthenticated. Please log in.' });
        }

        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                message: `Access denied. Required role(s): ${allowedRoles.join(', ')}. Your role: ${req.user.role}`,
            });
        }

        next();
    };
};

module.exports = authorize;
