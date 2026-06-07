const express = require('express');
const router = express.Router();
const settingController = require('../controllers/settingController');

router.get('/', settingController.getSettings);
router.put('/', settingController.updateSettings); // Route nay se xu ly ca upload file

module.exports = router;