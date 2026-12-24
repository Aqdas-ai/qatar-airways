const mongoose = require('mongoose');

const schema = new mongoose.Schema({
    page: { type: String, required: true },
    number: { type: Number, required: true },
    path: { type: String, required: true },
    label: String
});

schema.index({ page: 1, number: 1 }, { unique: true });

module.exports = mongoose.model('SiteImage', schema);
