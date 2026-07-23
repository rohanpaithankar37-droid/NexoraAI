const AIAgent = require('../models/AIAgent');
const WorkflowRun = require('../models/WorkflowRun');
const Recommendation = require('../models/Recommendation');
const { getIsMongoConnected } = require('../config/db');
const memoryDb = require('../utils/memoryStore');

// Helper: Seed initial AI agents, workflows, and recommendations
const checkAndSeedAgents = async (userId) => {
  if (getIsMongoConnected()) {
    const agentCount = await AIAgent.countDocuments();
    if (agentCount === 0) {
      await AIAgent.insertMany([
        { name: 'Data Analyst Agent', role: 'Cleans tables, analyzes Pearson coefficients', accuracyPercent: 96, tasksCompleted: 148, status: 'Active' },
        { name: 'Forecast Agent', role: 'Builds confidence prediction intervals', accuracyPercent: 95, tasksCompleted: 82, status: 'Active' },
        { name: 'Report Writer Agent', role: 'Generates PDF appendix tables', accuracyPercent: 98, tasksCompleted: 110, status: 'Active' },
        { name: 'Business Advisor Agent', role: 'Provides regional margin insights', accuracyPercent: 94, tasksCompleted: 56, status: 'Active' },
        { name: 'Data Cleaning Agent', role: 'Removes duplicates & imputes null cells', accuracyPercent: 97, tasksCompleted: 242, status: 'Active' }
      ]);

      await WorkflowRun.create({
        userId,
        name: 'Sales Forecast Multi-Agent Orchestration',
        steps: [
          { agentName: 'Data Cleaning Agent', status: 'Completed' },
          { agentName: 'Data Analyst Agent', status: 'Completed' },
          { agentName: 'Forecast Agent', status: 'Running' },
          { agentName: 'Report Writer Agent', status: 'Pending' }
        ],
        status: 'Running'
      });

      await Recommendation.insertMany([
        { userId, category: 'MODEL', title: 'XGBoost Forecasting deployed', details: 'Deploy version 1.2 of XGBoost to reduce residual errors by 11.4%.', impact: 'High' },
        { userId, category: 'COST', title: 'Tier subscription optimization', details: 'Downgrade to Starter tier as monthly API request count is below 200.', impact: 'Medium' },
        { userId, category: 'DATA_QUALITY', title: 'Outlier cleaning recommended', details: 'Execute cleaning run to filter IQR outliers in underperforming columns.', impact: 'High' }
      ]);
    }
  }
};

// API: Get AI Agents
exports.getAgents = async (req, res, next) => {
  try {
    const userId = req.user ? (req.user.id || req.user._id) : 'dev-user-123';
    await checkAndSeedAgents(userId);

    let list = [];
    if (getIsMongoConnected()) {
      list = await AIAgent.find({});
    } else {
      list = [
        { id: 1, name: 'Data Analyst Agent', role: 'Cleans tables, analyzes Pearson coefficients', accuracyPercent: 96, tasksCompleted: 148, status: 'Active' },
        { id: 2, name: 'Forecast Agent', role: 'Builds confidence prediction intervals', accuracyPercent: 95, tasksCompleted: 82, status: 'Active' }
      ];
    }
    res.status(200).json({ status: 'success', agents: list });
  } catch (error) {
    next(error);
  }
};

// API: Toggle Agent Status
exports.toggleAgent = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    let updated;
    if (getIsMongoConnected()) {
      updated = await AIAgent.findByIdAndUpdate(id, { status }, { new: true });
    } else {
      updated = { id, status };
    }
    res.status(200).json({ status: 'success', agent: updated });
  } catch (error) {
    next(error);
  }
};

// API: Get Workflow Runs
exports.getWorkflowRuns = async (req, res, next) => {
  try {
    const userId = req.user ? (req.user.id || req.user._id) : 'dev-user-123';
    await checkAndSeedAgents(userId);

    let list = [];
    if (getIsMongoConnected()) {
      list = await WorkflowRun.find({ userId }).sort({ createdAt: -1 });
    } else {
      list = [{
        id: 1,
        name: 'Sales Forecast Multi-Agent Orchestration',
        steps: [
          { agentName: 'Data Cleaning Agent', status: 'Completed' },
          { agentName: 'Forecast Agent', status: 'Running' }
        ],
        status: 'Running'
      }];
    }
    res.status(200).json({ status: 'success', runs: list });
  } catch (error) {
    next(error);
  }
};

// API: Create Workflow Run
exports.createWorkflowRun = async (req, res, next) => {
  try {
    const { name, steps } = req.body;
    const userId = req.user ? (req.user.id || req.user._id) : 'dev-user-123';

    let run;
    if (getIsMongoConnected()) {
      run = await WorkflowRun.create({
        userId,
        name,
        steps: steps.map(s => ({ agentName: s, status: 'Pending' })),
        status: 'Running'
      });
    } else {
      run = { id: `run-${Date.now()}`, name, steps: steps.map(s => ({ agentName: s, status: 'Pending' })), status: 'Running' };
    }

    res.status(201).json({ status: 'success', run });
  } catch (error) {
    next(error);
  }
};

// API: Get recommendations
exports.getRecommendations = async (req, res, next) => {
  try {
    const userId = req.user ? (req.user.id || req.user._id) : 'dev-user-123';
    await checkAndSeedAgents(userId);

    let list = [];
    if (getIsMongoConnected()) {
      list = await Recommendation.find({ userId });
    } else {
      list = [
        { id: 1, category: 'MODEL', title: 'XGBoost Forecasting deployed', details: 'Deploy version 1.2 of XGBoost to reduce residual errors by 11.4%.', impact: 'High' }
      ];
    }
    res.status(200).json({ status: 'success', recommendations: list });
  } catch (error) {
    next(error);
  }
};
