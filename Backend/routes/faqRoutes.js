const express = require('express');
const router = express.Router();
const faqController = require('../controllers/faqController');

router.get('/faqList', faqController.getFaqList);
router.get('/', faqController.getFaqs);
router.post('/', faqController.addFaqs);
router.put('/', faqController.updateFaqs);
router.delete('/bulk/:ids', faqController.deleteFaqs);
router.delete('/', faqController.deleteFaqs);

module.exports = router;
