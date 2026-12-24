const User = require("../models/User");

module.exports = async (req, res, next) => {
  try {
    const user = req.session.userId && await User.findById(req.session.userId);
    if (!user || user.role !== "admin") return res.status(403).json({ message: "Admin login required." });
    next();
  } catch (error) {
    next(error);
  }
};
