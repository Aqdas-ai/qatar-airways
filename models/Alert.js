const mongoose = require('mongoose');

module.exports = mongoose.model('Alert', new mongoose.Schema({
    title: { type: String, required: true, trim: true },
    label: { type: String, default: '', trim: true },
    active: { type: Boolean, default: true }
}, { timestamps: true }));
