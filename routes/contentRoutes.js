const express = require("express");
const router = express.Router();
const requireAdmin = require("../middleware/requireAdmin");
const upload = require("../middleware/upload");
const content = require("../controllers/contentController");

router.get("/page/:page", content.getPage);
router.get("/images", requireAdmin, content.getImages);
router.put("/images/:id", requireAdmin, upload.single("image"), content.replaceImage);
router.put("/settings", requireAdmin, content.saveSettings);

router.post('/images', requireAdmin, upload.single('image'), content.addImage);
router.delete('/images/:id', requireAdmin, content.deleteImage);
router.post('/alerts', requireAdmin, content.addAlert);
router.delete('/alerts/:id', requireAdmin, content.deleteAlert);
module.exports = router;
