const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');

const publicUser = (user) => ({
    _id: user._id,
    name: user.name,
    email: user.email
});

const sendError = (res, error) => {
    if (error.code === 11000) {
        return res.status(409).json({ message: 'Email already registered' });
    }
    const status = error.name === 'ValidationError' ? 400 : 500;
    res.status(status).json({ message: error.message });
};

const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body || {};

        if (!name || !name.trim() || !email || !password) {
            return res.status(400).json({ message: 'Name, email and password are required' });
        }

        if (!/^\S+@\S+\.\S+$/.test(email)) {
            return res.status(400).json({ message: 'Please enter a valid email' });
        }

        if (password.length < 6) {
            return res.status(400).json({ message: 'Password must be at least 6 characters' });
        }

        const existingUser = await User.findOne({ email: email.toLowerCase() });

        if (existingUser) {
            return res.status(409).json({ message: 'Email already registered' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({ name, email, password: hashedPassword });

        res.status(201).json(publicUser(user));

    } catch (error) {
        sendError(res, error);
    }
};

const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body || {};

        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password are required' });
        }

        const user = await User.findOne({ email: email.toLowerCase() });

        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        req.session.regenerate((error) => {
            if (error) return res.status(500).json({ message: 'Login failed' });
            req.session.userId = user._id.toString();
            res.json({ ...publicUser(user), role: user.role });
        });

    } catch (error) {
        res.status(500).json({ message: 'Login failed' });
    }
};

const getUser = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid user ID' });
        }

        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json(publicUser(user));

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const updateUser = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid user ID' });
        }

        const { currentPassword, name, newPassword } = req.body || {};

        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        if (!currentPassword || !(await bcrypt.compare(currentPassword, user.password))) {
            return res.status(401).json({ message: 'Current password is incorrect' });
        }

        if (name !== undefined) {
            user.name = name;
        }

        if (newPassword) {
            if (newPassword.length < 6) {
                return res.status(400).json({ message: 'New password must be at least 6 characters' });
            }
            user.password = await bcrypt.hash(newPassword, 10);
        }

        await user.save();

        res.json(publicUser(user));

    } catch (error) {
        sendError(res, error);
    }
};

const deleteUser = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid user ID' });
        }

        const { password } = req.body || {};

        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        if (!password || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({ message: 'Password is incorrect' });
        }

        await User.findByIdAndDelete(user._id);

        res.json({ message: 'Account deleted' });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { registerUser, loginUser, getUser, updateUser, deleteUser };
