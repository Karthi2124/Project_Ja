// models/Task.js
const mongoose = require("mongoose");

// 🔹 Subtask schema
const subTaskSchema = new mongoose.Schema(
  {
    id: { type: Number }, // frontend temporary ID
    title: { type: String, required: true },
    description: { type: String },
    status: {
      type: String,
      enum: ["Pending", "In Progress", "Done"],
      default: "Pending",
    },
  },
  { _id: false }
);

// 🔹 Document schema
const documentSchema = new mongoose.Schema(
  {
    name: { type: String },
    type: { type: String },
    uri: { type: String }, // frontend local path or uploaded file URL
  },
  { _id: false }
);

// 🔹 Main task schema
const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true },

    // Dynamic fields
    category: { type: String, required: true },
    subCategory: { type: String, required: true },
    taskClass: { type: String, required: true }, // ✅ consistent with frontend
    machine: { type: String, required: true },

    // Assigned employee (empId string from Employee model/context)
    assignedTo: { type: String, required: true },

    // Priority & Status
    priority: {
      type: String,
      enum: ["Low", "Medium", "High"],
      default: "Medium",
    },
    status: {
      type: String,
      enum: ["New", "Assigned", "In Progress", "Completed"],
      default: "New",
    },

    // Due date
    dueDate: { type: Date },

    // Attachments
    document: documentSchema,

    // Subtasks
    subTasks: [subTaskSchema],
  },
  { timestamps: true } // adds createdAt & updatedAt automatically
);

module.exports = mongoose.model("Task", taskSchema);
