const express = require('express');
const router = express.Router();
const datasetController = require('../controllers/datasetController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// Mount routes relative to /api/datasets
router.post('/upload', protect, upload.single('file'), datasetController.uploadDataset);
router.get('/', protect, datasetController.getDatasets);
router.get('/statistics', protect, datasetController.getStatistics);
router.post('/preview', protect, upload.single('file'), datasetController.previewDatasetFile);

router.get('/:id', protect, datasetController.getDatasetById);
router.put('/:id', protect, datasetController.updateDataset);
router.delete('/:id', protect, datasetController.deleteDataset);

module.exports = router;
