const jwt = require('jsonwebtoken');
const User = require('../models/User');

// POST /api/auth/register
const register = async (req, res) => {
    try {
        const { username, password, role, tenantId } = req.body;

        if (!username || !password || !tenantId) {
            return res.status(400).json({ message: 'username, password, and tenantId are required.' });
        }

        const existing = await User.findOne({ username });
        if (existing) {
            return res.status(409).json({ message: 'Username already exists.' });
        }

        const user = new User({
            username,
            password,
            role: role || 'Viewer',
            tenantId,
        });

        await user.save();
        res.status(201).json({ message: 'User registered successfully.', username: user.username, role: user.role, tenantId: user.tenantId });
    } catch (err) {
        console.error('Register error:', err);
        res.status(500).json({ message: 'Server error.', error: err.message });
    }
};

// POST /api/auth/login
const login = async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({ message: 'username and password are required.' });
        }

        const user = await User.findOne({ username });
        if (!user) {
            return res.status(401).json({ message: 'Invalid credentials.' });
        }

        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid credentials.' });
        }

        const token = jwt.sign(
            {
                userId: user._id,
                username: user.username,
                role: user.role,
                tenantId: user.tenantId,
            },
            process.env.JWT_SECRET,
            { expiresIn: '8h' }
        );

        res.json({
            token,
            user: {
                userId: user._id,
                username: user.username,
                role: user.role,
                tenantId: user.tenantId,
            },
        });
    } catch (err) {
        console.error('Login error:', err);
        res.status(500).json({ message: 'Server error.', error: err.message });
    }
};

module.exports = { register, login };
