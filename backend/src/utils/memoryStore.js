// In-memory fallback store for zero-friction local execution
const memoryDb = {
  users: [],
  datasets: [],
  analytics: [],
  predictions: [],
  reports: []
};

module.exports = memoryDb;
