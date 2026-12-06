const express = require('express');
const router = express.Router();
const treatmentController = require('../controllers/treatmentController');

router.get('/treatmentList', treatmentController.getTreatmentList);
router.get('/', treatmentController.getTreatments);
router.post('/', treatmentController.addTreatments);
router.put('/', treatmentController.updateTreatments);
router.delete('/bulk/:ids', treatmentController.deleteTreatments);
router.delete('/', treatmentController.deleteTreatments);

module.exports = router;
