const Dataset = require('../models/Dataset');
const AIServiceProxy = require('../services/aiServiceProxy');
const { getIsMongoConnected } = require('../config/db');
const memoryDb = require('../utils/memoryStore');
const path = require('path');

exports.generateReport = async (req, res, next) => {
  try {
    const { datasetId, datasetName, edaData, predictionData } = req.body;
    let selectedDatasetName = datasetName;
    let selectedEdaData = edaData;
    let selectedPredictionData = predictionData;
    let targetDatasetId = datasetId;

    if (datasetId) {
      let dataset;
      if (getIsMongoConnected()) {
        dataset = await Dataset.findById(datasetId);
      } else {
        dataset = memoryDb.datasets.find(d => (d.id === datasetId || d._id === datasetId)) || memoryDb.datasets[0];
      }
      
      if (dataset) {
        selectedDatasetName = dataset.fileName;
        selectedEdaData = dataset.edaData;
        targetDatasetId = dataset._id || dataset.id;

        // If predictionData is not provided, attempt to run quick forecast proxy for complete PDF report
        if (!selectedPredictionData) {
          try {
            selectedPredictionData = await AIServiceProxy.forecastSales(dataset.filePath, dataset.fileName, null, 90);
          } catch (err) {
            console.warn("Could not compute dynamic forecast for report:", err.message);
          }
        }
      }
    }

    if (!selectedDatasetName || !selectedEdaData) {
      return res.status(400).json({ message: 'datasetName and edaData (or datasetId) are required.' });
    }

    const pdfBuffer = await AIServiceProxy.generateReport(selectedDatasetName, selectedEdaData, selectedPredictionData);
    
    // Update dataset history status (Enhancement 7)
    if (targetDatasetId) {
      const updateData = { reportGenerated: true, status: 'Completed' };
      if (getIsMongoConnected()) {
        await Dataset.findByIdAndUpdate(targetDatasetId, updateData);
      } else {
        const ds = memoryDb.datasets.find(d => (d.id === targetDatasetId || d._id === targetDatasetId));
        if (ds) {
          Object.assign(ds, updateData);
        }
      }
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=Report_${selectedDatasetName.replace(/\s+/g, '_')}.pdf`);
    res.send(pdfBuffer);
  } catch (error) {
    next(error);
  }
};
