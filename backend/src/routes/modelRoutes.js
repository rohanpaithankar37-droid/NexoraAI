const express = require('express');
const router = express.Router();
const modelController = require('../controllers/modelController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.post('/train', protect, modelController.trainModel);
router.get('/history', protect, modelController.getModelHistory);
router.get('/compare', protect, modelController.compareModels);

router.put('/:id/deploy', protect, modelController.deployModel);
router.post('/:id/predict', protect, upload.single('file'), modelController.runPredictions);

module.exports = router;
