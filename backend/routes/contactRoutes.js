// backend/routes/contactRoutes.js
const express = require('express');
const router = express.Router();
const contactController = require('../controllers/contactController');

// Public routes de client gui lien he
router.post('/', contactController.createContact);

// Route cho admin
router.get('/', contactController.getContacts);
router.patch('/:id/reply', contactController.replyContact);
router.delete('/:id', contactController.deleteContact);

module.exports = router;