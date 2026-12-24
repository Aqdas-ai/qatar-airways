const SiteImage = require('../models/SiteImage');
const Setting = require('../models/Setting');
const Alert = require('../models/Alert');

const handle = (action) => (req, res, next) => action(req, res).catch(next);
const uploaded = (req) => {
    if (!req.file) throw Object.assign(new Error('Choose an image.'), { status: 400 });
    return '/uploads/' + req.file.filename;
};

exports.getPage = handle(async (req, res) => {
    const [settings, images, alerts] = await Promise.all([
        Setting.findOne(),
        SiteImage.find({ page: { $in: [req.params.page, 'global'] } }).sort({ number: 1 }),
        Alert.find({ active: { $ne: false } })
    ]);
    res.set('Cache-Control', 'no-store').json({ settings, images, alerts });
});

exports.getImages = handle(async (req, res) => res.json(await SiteImage.find().sort({ page: 1, number: 1 })));

exports.addImage = handle(async (req, res) => {
    const { page, label } = req.body;
    const last = await SiteImage.findOne({ page }).sort({ number: -1 });
    res.status(201).json(await SiteImage.create({ page, label, number: last ? last.number + 1 : 1, path: uploaded(req) }));
});

exports.replaceImage = handle(async (req, res) => res.json(await SiteImage.findByIdAndUpdate(req.params.id, { path: uploaded(req) }, { new: true })));

exports.deleteImage = handle(async (req, res) => res.json(await SiteImage.findByIdAndDelete(req.params.id)));

exports.saveSettings = handle(async (req, res) => res.json(await Setting.findOneAndUpdate({}, { siteName: req.body.siteName }, { new: true, upsert: true, runValidators: true })));

exports.addAlert = handle(async (req, res) => res.status(201).json(await Alert.create({ title: req.body.title, label: req.body.label })));

exports.deleteAlert = handle(async (req, res) => res.json(await Alert.findByIdAndDelete(req.params.id)));
