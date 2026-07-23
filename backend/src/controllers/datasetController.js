const Dataset = require('../models/Dataset');
const { getIsMongoConnected } = require('../config/db');
const memoryDb = require('../utils/memoryStore');
const path = require('path');
const fs = require('fs');
const XLSX = require('xlsx');

// Core helper: Process file data and calculate statistics/types/quality metrics
const analyzeFileData = (filePath, originalName) => {
  try {
    const workbook = XLSX.readFile(filePath);
    const sheetName = workbook.SheetNames[0];
    if (!sheetName) {
      throw new Error('Empty spreadsheet file. No sheets found.');
    }
    const sheet = workbook.Sheets[sheetName];
    const rawRows = XLSX.utils.sheet_to_json(sheet, { defval: "" });

    if (rawRows.length === 0) {
      throw new Error('Empty spreadsheet file. No row data found.');
    }

    // Extract headers (keys from the first row, or collect all keys across rows)
    const headerSet = new Set();
    rawRows.forEach(row => {
      Object.keys(row).forEach(k => headerSet.add(k));
    });
    const headerNames = Array.from(headerSet).filter(h => h.trim() !== '');

    if (headerNames.length === 0) {
      throw new Error('Missing headers or headers contain invalid fields.');
    }

    const totalRows = rawRows.length;
    const totalCells = totalRows * headerNames.length;
    let totalCellsMissing = 0;

    // Analyze columns
    const columnsInfo = headerNames.map(col => {
      const values = rawRows.map(r => r[col]);
      const nonEmptyValues = values.filter(v => v !== undefined && v !== null && v !== "");
      
      const missingCount = totalRows - nonEmptyValues.length;
      totalCellsMissing += missingCount;
      const completeness = totalRows > 0 ? Math.round(((totalRows - missingCount) / totalRows) * 100) : 100;
      
      const uniqueVals = new Set(nonEmptyValues);
      const uniqueCount = uniqueVals.size;

      // Classify column type
      let detectedType = 'Text';
      
      if (nonEmptyValues.length > 0) {
        // Try Boolean
        const isBool = nonEmptyValues.every(v => {
          const s = String(v).toLowerCase().trim();
          return s === 'true' || s === 'false' || s === 'yes' || s === 'no' || s === '1' || s === '0';
        });
        
        // Try Date
        const isDate = nonEmptyValues.every(v => {
          const d = Date.parse(v);
          return !isNaN(d) && String(v).match(/^\d{4}[-/.]\d{2}[-/.]\d{2}/);
        });

        // Try Currency
        const isCurrency = nonEmptyValues.every(v => {
          const s = String(v).trim();
          return s.startsWith('$') || s.startsWith('€') || s.startsWith('£') || s.includes('USD') || s.includes('EUR');
        });

        // Try Percentage
        const isPercentage = nonEmptyValues.every(v => {
          const s = String(v).trim();
          return s.endsWith('%');
        });

        // Try Numeric
        const isNumeric = nonEmptyValues.every(v => {
          const cleanVal = String(v).replace(/[\$,%]/g, '').trim();
          return !isNaN(Number(cleanVal)) && cleanVal !== '';
        });

        if (isBool) {
          detectedType = 'Boolean';
        } else if (isDate) {
          detectedType = 'Date';
        } else if (isCurrency) {
          detectedType = 'Currency';
        } else if (isPercentage) {
          detectedType = 'Percentage';
        } else if (isNumeric) {
          detectedType = 'Numeric';
        } else if (uniqueCount < totalRows * 0.2) {
          // Categorical if unique values represent less than 20% of data
          detectedType = 'Categorical';
        }
      }

      return {
        name: col,
        type: detectedType,
        missingCount,
        completeness,
        uniqueValues: uniqueCount
      };
    });

    // Calculate duplicate rows count
    const seenRows = new Set();
    let duplicateRows = 0;
    rawRows.forEach(row => {
      const serialized = JSON.stringify(row);
      if (seenRows.has(serialized)) {
        duplicateRows++;
      } else {
        seenRows.add(serialized);
      }
    });

    // Empty columns count
    const emptyColumns = columnsInfo.filter(c => c.completeness === 0).map(c => c.name);

    // Quality Summary metrics
    const qualitySummary = {
      missingValues: totalCellsMissing,
      duplicateRows,
      emptyColumnsCount: emptyColumns.length,
      emptyColumns,
      nullPercentage: totalCells > 0 ? parseFloat(((totalCellsMissing / totalCells) * 100).toFixed(2)) : 0,
      completenessScore: totalCells > 0 ? parseFloat((((totalCells - totalCellsMissing) / totalCells) * 100).toFixed(2)) : 100
    };

    return {
      columns: columnsInfo,
      rowsCount: totalRows,
      previewData: rawRows.slice(0, 20), // preview first 20 rows
      qualitySummary
    };
  } catch (error) {
    throw new Error(`Corrupted file or parse failure: ${error.message}`);
  }
};

// API: Upload dataset and analyze quality metrics
exports.uploadDataset = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No dataset file provided.' });
    }

    const { datasetName, description, tags } = req.body;
    if (!datasetName) {
      // Cleanup uploaded file before throwing
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ message: 'Dataset name is required' });
    }

    const userId = req.user ? (req.user.id || req.user._id) : 'dev-user-123';
    
    // Uniqueness validation check
    let duplicateFound = false;
    if (getIsMongoConnected()) {
      const existing = await Dataset.findOne({ userId, datasetName });
      if (existing) duplicateFound = true;
    } else {
      const existing = memoryDb.datasets.find(d => d.userId === userId && d.datasetName === datasetName);
      if (existing) duplicateFound = true;
    }

    if (duplicateFound) {
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ message: 'Duplicate dataset name. Please select a unique identifier.' });
    }

    // Process file and extract quality metrics
    const analysis = analyzeFileData(req.file.path, req.file.originalname);

    const parsedTags = typeof tags === 'string' ? tags.split(',').map(t => t.trim()) : (tags || []);

    const datasetObj = {
      userId,
      datasetName,
      originalFileName: req.file.originalname,
      fileType: path.extname(req.file.originalname).replace('.', '').toLowerCase(),
      fileSize: req.file.size,
      rows: analysis.rowsCount,
      columns: analysis.columns,
      previewData: analysis.previewData,
      uploadDate: new Date(),
      status: 'Uploaded',
      description: description || '',
      tags: parsedTags,
      storagePath: req.file.path,
      analysisStatus: 'Completed',
      
      // Compatibility keys
      fileName: req.file.originalname,
      filePath: req.file.path,
      cleaningSummary: analysis.qualitySummary,
      edaData: { stats: analysis.qualitySummary }
    };

    let savedDataset;
    if (getIsMongoConnected()) {
      savedDataset = await Dataset.create(datasetObj);
    } else {
      savedDataset = { id: `ds-${Date.now()}`, _id: `ds-${Date.now()}`, ...datasetObj, createdAt: new Date(), updatedAt: new Date() };
      memoryDb.datasets.push(savedDataset);
    }

    res.status(201).json({
      status: 'success',
      message: 'Dataset uploaded and parsed successfully.',
      dataset: savedDataset
    });
  } catch (error) {
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(400).json({ message: error.message });
  }
};

// API: Get all datasets with Search & Filter
exports.getDatasets = async (req, res, next) => {
  try {
    const userId = req.user ? (req.user.id || req.user._id) : 'dev-user-123';
    const { search, tags, status, sort } = req.query;

    let datasets = [];
    if (getIsMongoConnected()) {
      let query = { userId };
      if (search) {
        query.datasetName = { $regex: search, $options: 'i' };
      }
      if (tags) {
        query.tags = { $in: tags.split(',').map(t => t.trim()) };
      }
      if (status) {
        query.status = status;
      }

      let sortQuery = { uploadDate: -1 }; // default newest
      if (sort === 'oldest') sortQuery = { uploadDate: 1 };
      else if (sort === 'largest') sortQuery = { fileSize: -1 };
      else if (sort === 'smallest') sortQuery = { fileSize: 1 };
      else if (sort === 'recently_used') sortQuery = { updatedAt: -1 };

      datasets = await Dataset.find(query).sort(sortQuery);
    } else {
      datasets = memoryDb.datasets.filter(d => d.userId === userId);
      
      if (search) {
        datasets = datasets.filter(d => d.datasetName.toLowerCase().includes(search.toLowerCase()));
      }
      if (tags) {
        const tagArr = tags.split(',').map(t => t.trim().toLowerCase());
        datasets = datasets.filter(d => d.tags.some(t => tagArr.includes(t.toLowerCase())));
      }
      if (status) {
        datasets = datasets.filter(d => d.status === status);
      }

      if (sort === 'oldest') {
        datasets.sort((a, b) => new Date(a.uploadDate) - new Date(b.uploadDate));
      } else if (sort === 'largest') {
        datasets.sort((a, b) => b.fileSize - a.fileSize);
      } else if (sort === 'smallest') {
        datasets.sort((a, b) => a.fileSize - b.fileSize);
      } else if (sort === 'recently_used') {
        datasets.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
      } else {
        datasets.sort((a, b) => new Date(b.uploadDate) - new Date(a.uploadDate));
      }
    }

    res.status(200).json({ status: 'success', datasets });
  } catch (error) {
    next(error);
  }
};

// API: Get details by ID
exports.getDatasetById = async (req, res, next) => {
  try {
    const { id } = req.params;
    let dataset;

    if (getIsMongoConnected()) {
      dataset = await Dataset.findById(id);
    } else {
      dataset = memoryDb.datasets.find(d => d.id === id || d._id === id);
    }

    if (!dataset) {
      return res.status(404).json({ message: 'Dataset not found.' });
    }

    res.status(200).json({ status: 'success', dataset });
  } catch (error) {
    next(error);
  }
};

// API: Update Metadata (Rename / Tag updates / description updates)
exports.updateDataset = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { datasetName, description, tags, status } = req.body;
    const userId = req.user ? (req.user.id || req.user._id) : 'dev-user-123';

    let updated;
    if (getIsMongoConnected()) {
      // Name uniqueness check if renaming
      if (datasetName) {
        const dup = await Dataset.findOne({ userId, datasetName, _id: { $ne: id } });
        if (dup) {
          return res.status(400).json({ message: 'Duplicate dataset name. Please select a unique identifier.' });
        }
      }
      
      const parsedTags = typeof tags === 'string' ? tags.split(',').map(t => t.trim()) : tags;

      updated = await Dataset.findByIdAndUpdate(
        id,
        { 
          ...(datasetName && { datasetName }),
          ...(description !== undefined && { description }),
          ...(tags !== undefined && { tags: parsedTags }),
          ...(status && { status })
        },
        { new: true, runValidators: true }
      );
    } else {
      const idx = memoryDb.datasets.findIndex(d => d.id === id || d._id === id);
      if (idx !== -1) {
        if (datasetName) {
          const dup = memoryDb.datasets.find(d => d.userId === userId && d.datasetName === datasetName && d.id !== id && d._id !== id);
          if (dup) {
            return res.status(400).json({ message: 'Duplicate dataset name. Please select a unique identifier.' });
          }
          memoryDb.datasets[idx].datasetName = datasetName;
        }
        if (description !== undefined) memoryDb.datasets[idx].description = description;
        if (tags !== undefined) {
          memoryDb.datasets[idx].tags = typeof tags === 'string' ? tags.split(',').map(t => t.trim()) : tags;
        }
        if (status) memoryDb.datasets[idx].status = status;
        memoryDb.datasets[idx].updatedAt = new Date();
        updated = memoryDb.datasets[idx];
      }
    }

    if (!updated) {
      return res.status(404).json({ message: 'Dataset not found.' });
    }

    res.status(200).json({ status: 'success', message: 'Dataset updated successfully.', dataset: updated });
  } catch (error) {
    next(error);
  }
};

// API: Delete Dataset
exports.deleteDataset = async (req, res, next) => {
  try {
    const { id } = req.params;
    let targetDataset;

    if (getIsMongoConnected()) {
      targetDataset = await Dataset.findById(id);
    } else {
      targetDataset = memoryDb.datasets.find(d => d.id === id || d._id === id);
    }

    if (!targetDataset) {
      return res.status(404).json({ message: 'Dataset not found.' });
    }

    // Delete local storage file if it exists
    const fullPath = targetDataset.storagePath || targetDataset.filePath;
    if (fullPath && fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
    }

    if (getIsMongoConnected()) {
      await Dataset.findByIdAndDelete(id);
    } else {
      memoryDb.datasets = memoryDb.datasets.filter(d => d.id !== id && d._id !== id);
    }

    res.status(200).json({ status: 'success', message: 'Dataset deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

// API: Dry-Run Upload File Preview without DB Save
exports.previewDatasetFile = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded for previewing' });
    }

    const analysis = analyzeFileData(req.file.path, req.file.originalname);
    
    // Cleanup temporary preview file
    fs.unlinkSync(req.file.path);

    res.status(200).json({
      status: 'success',
      preview: {
        fileName: req.file.originalname,
        fileType: path.extname(req.file.originalname).replace('.', '').toLowerCase(),
        fileSize: req.file.size,
        rows: analysis.rowsCount,
        columns: analysis.columns,
        previewData: analysis.previewData,
        qualitySummary: analysis.qualitySummary
      }
    });
  } catch (error) {
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(400).json({ message: error.message });
  }
};

// API: Aggregated Statistics across all datasets
exports.getStatistics = async (req, res, next) => {
  try {
    const userId = req.user ? (req.user.id || req.user._id) : 'dev-user-123';
    let datasets = [];

    if (getIsMongoConnected()) {
      datasets = await Dataset.find({ userId });
    } else {
      datasets = memoryDb.datasets.filter(d => d.userId === userId);
    }

    const totalDatasets = datasets.length;
    const totalRowsCount = datasets.reduce((sum, d) => sum + (d.rows || 0), 0);
    const totalStorageBytes = datasets.reduce((sum, d) => sum + (d.fileSize || 0), 0);
    
    let totalAnomalies = 0;
    datasets.forEach(d => {
      const summary = d.cleaningSummary || {};
      totalAnomalies += (summary.duplicateRows || 0) + (summary.emptyColumnsCount || 0);
    });

    res.status(200).json({
      status: 'success',
      statistics: {
        totalDatasets,
        totalRowsCount,
        totalStorageBytes,
        totalAnomalies
      }
    });
  } catch (error) {
    next(error);
  }
};
