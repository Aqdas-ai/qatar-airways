const mongoose = require('mongoose');

module.exports = mongoose.model('Setting', new mongoose.Schema({
    siteName: { type: String, required: true, trim: true }
}));
