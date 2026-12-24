module.exports = (req, res, next) => {
    if (req.session.userId !== req.params.id) return res.status(401).json({ message: 'Please log in first.' });
    next();
};
