const Comment = require('../models/Comment');
const Task = require('../models/Task');
const WorkflowRule = require('../models/WorkflowRule');
const { getIsMongoConnected } = require('../config/db');
const memoryDb = require('../utils/memoryStore');

// Helper: Seed default collaboration task, comments, and rules
const checkAndSeedCollaboration = async (userId) => {
  if (getIsMongoConnected()) {
    const taskCount = await Task.countDocuments({ userId });
    if (taskCount === 0) {
      await Task.insertMany([
        { userId, title: 'Inspect missing value anomalies', description: 'Review high-null percent column fields in sales spreadsheet', priority: 'High', status: 'Todo' },
        { userId, title: 'Train baseline Decision Tree model', description: 'Tuning Decision Tree algorithm for forecasting baseline comparison', priority: 'Medium', status: 'InProgress' },
        { userId, title: 'Export Q2 revenue PDF report', description: 'Download executive summary report draft for alignment review', priority: 'Low', status: 'Done' }
      ]);

      await WorkflowRule.insertMany([
        { userId, triggerEvent: 'DATASET_UPLOADED', actionEvent: 'PREPROCESS_DATA', status: 'Active' },
        { userId, triggerEvent: 'MODEL_TRAINED', actionEvent: 'GENERATE_REPORT', status: 'Active' },
        { userId, triggerEvent: 'ANOMALY_DETECTED', actionEvent: 'EMAIL_ADMIN', status: 'Active' }
      ]);
    }
  }
};

// API: Create comment
exports.createComment = async (req, res, next) => {
  try {
    const { targetId, targetType, text, parentId } = req.body;
    if (!targetId || !targetType || !text) {
      return res.status(400).json({ message: 'Target identifier, type, and text are required' });
    }

    const userId = req.user ? (req.user.id || req.user._id) : 'dev-user-123';
    const userName = req.user ? (req.user.name || req.user.email) : 'Dev Analyst';

    let comment;
    if (getIsMongoConnected()) {
      comment = await Comment.create({ userId, userName, targetId, targetType, text, parentId });
    } else {
      comment = { id: `c-${Date.now()}`, userId, userName, targetId, targetType, text, parentId, createdAt: new Date() };
    }

    res.status(201).json({ status: 'success', comment });
  } catch (error) {
    next(error);
  }
};

// API: Get comments list
exports.getComments = async (req, res, next) => {
  try {
    const { targetId } = req.params;
    let list = [];
    if (getIsMongoConnected()) {
      list = await Comment.find({ targetId }).sort({ createdAt: 1 });
    } else {
      list = [{ id: 1, userName: 'Admin Dev', text: 'Looks like data completeness score is at 98.2%!', createdAt: new Date() }];
    }
    res.status(200).json({ status: 'success', comments: list });
  } catch (error) {
    next(error);
  }
};

// API: Create Task
exports.createTask = async (req, res, next) => {
  try {
    const { title, description, assignedTo, priority, status, dueDate } = req.body;
    if (!title) return res.status(400).json({ message: 'Task title is required' });

    const userId = req.user ? (req.user.id || req.user._id) : 'dev-user-123';

    let task;
    if (getIsMongoConnected()) {
      task = await Task.create({ userId, title, description, assignedTo, priority, status, dueDate });
    } else {
      task = { id: `t-${Date.now()}`, userId, title, description, assignedTo, priority, status, dueDate };
    }
    res.status(201).json({ status: 'success', task });
  } catch (error) {
    next(error);
  }
};

// API: Get Tasks
exports.getTasks = async (req, res, next) => {
  try {
    const userId = req.user ? (req.user.id || req.user._id) : 'dev-user-123';
    await checkAndSeedCollaboration(userId);

    let list = [];
    if (getIsMongoConnected()) {
      list = await Task.find({ userId });
    } else {
      list = [
        { id: 1, title: 'Inspect missing value anomalies', priority: 'High', status: 'Todo' }
      ];
    }
    res.status(200).json({ status: 'success', tasks: list });
  } catch (error) {
    next(error);
  }
};

// API: Update Task
exports.updateTask = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updateFields = req.body;

    let updated;
    if (getIsMongoConnected()) {
      updated = await Task.findByIdAndUpdate(id, updateFields, { new: true });
    } else {
      updated = { id, ...updateFields };
    }

    res.status(200).json({ status: 'success', task: updated });
  } catch (error) {
    next(error);
  }
};

// API: Create Workflow Rule
exports.createWorkflowRule = async (req, res, next) => {
  try {
    const { triggerEvent, actionEvent } = req.body;
    if (!triggerEvent || !actionEvent) {
      return res.status(400).json({ message: 'Trigger event and action events are required' });
    }

    const userId = req.user ? (req.user.id || req.user._id) : 'dev-user-123';

    let rule;
    if (getIsMongoConnected()) {
      rule = await WorkflowRule.create({ userId, triggerEvent, actionEvent });
    } else {
      rule = { id: `rule-${Date.now()}`, userId, triggerEvent, actionEvent, status: 'Active' };
    }
    res.status(201).json({ status: 'success', rule });
  } catch (error) {
    next(error);
  }
};

// API: Get Workflow Rules
exports.getWorkflowRules = async (req, res, next) => {
  try {
    const userId = req.user ? (req.user.id || req.user._id) : 'dev-user-123';
    await checkAndSeedCollaboration(userId);

    let list = [];
    if (getIsMongoConnected()) {
      list = await WorkflowRule.find({ userId });
    } else {
      list = [{ id: 1, triggerEvent: 'DATASET_UPLOADED', actionEvent: 'PREPROCESS_DATA', status: 'Active' }];
    }
    res.status(200).json({ status: 'success', rules: list });
  } catch (error) {
    next(error);
  }
};
