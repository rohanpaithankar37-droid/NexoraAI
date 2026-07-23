const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  title: { type: String, required: true },
  description: { type: String },
  assignedTo: { type: String }, // user email
  priority: { 
    type: String, 
    enum: ['Low', 'Medium', 'High'], 
    default: 'Medium' 
  },
  status: { 
    type: String, 
    enum: ['Todo', 'InProgress', 'Done'], 
    default: 'Todo' 
  },
  dueDate: { type: Date }
}, {
  timestamps: true
});

module.exports = mongoose.model('Task', taskSchema);
