const express = require("express");
const router = express.Router();
const Task = require("../models/Task");

// ===============================
// CREATE Task
// ===============================
router.post("/", async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      subCategory,
      taskClass,
      machine,
      assignedTo,
      priority,
      status,
      dueDate,
      document,
      subTasks,
    } = req.body;

    const task = new Task({
      title,
      description,
      category,
      subCategory,
      taskClass,
      machine,
      assignedTo,
      priority,
      status,
      dueDate,
      document,
      subTasks,
    });

    const savedTask = await task.save();
    res.status(201).json(savedTask);
  } catch (err) {
    console.error("❌ Task creation error:", err.message);
    res.status(400).json({
      error: "Failed to create task",
      details: err.message,
    });
  }
});

// ===============================
// GET All Tasks (optionally filter by employeeId)
// ===============================
router.get("/", async (req, res) => {
  try {
    const { employeeId } = req.query;
    const filter = employeeId ? { assignedTo: employeeId } : {};
    const tasks = await Task.find(filter).sort({ createdAt: -1 });
    res.json(tasks);
  } catch (err) {
    console.error("❌ Fetch tasks error:", err.message);
    res.status(500).json({ error: "Failed to fetch tasks" });
  }
});

// ===============================
// GET Single Task by ID
// ===============================
router.get("/:id", async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ error: "Task not found" });
    res.json(task);
  } catch (err) {
    console.error("❌ Fetch single task error:", err.message);
    res.status(500).json({ error: "Failed to fetch task" });
  }
});

// ===============================
// UPDATE Task
// ===============================
router.put("/:id", async (req, res) => {
  try {
    const { _id, id, ...updates } = req.body;

    // ✅ Only allow these fields to be updated
    const allowedFields = [
      "title",
      "description",
      "category",
      "subCategory",
      "taskClass",
      "machine",
      "assignedTo",
      "priority",
      "status",
      "dueDate",
      "document",
      "subTasks",
    ];

    const safeUpdates = {};
    Object.keys(updates).forEach((key) => {
      if (allowedFields.includes(key)) {
        safeUpdates[key] = updates[key];
      }
    });

    // ✅ Validate status if updating
    if (safeUpdates.status) {
      const validStatuses = ["New", "Assigned", "In Progress", "Completed"];
      if (!validStatuses.includes(safeUpdates.status)) {
        return res.status(400).json({ error: "Invalid status value" });
      }
    }

    const updatedTask = await Task.findByIdAndUpdate(
      req.params.id,
      { $set: safeUpdates },
      { new: true, runValidators: true }
    );

    if (!updatedTask) {
      return res.status(404).json({ error: "Task not found" });
    }

    res.json(updatedTask);
  } catch (err) {
    console.error("❌ Update task error:", err.message);
    res.status(400).json({
      error: "Failed to update task",
      details: err.message,
    });
  }
});

// ===============================
// DELETE Task
// ===============================
router.delete("/:id", async (req, res) => {
  try {
    const deletedTask = await Task.findByIdAndDelete(req.params.id);
    if (!deletedTask) return res.status(404).json({ error: "Task not found" });
    res.json({ message: "Task deleted successfully" });
  } catch (err) {
    console.error("❌ Delete task error:", err.message);
    res.status(500).json({ error: "Failed to delete task" });
  }
});

module.exports = router;
