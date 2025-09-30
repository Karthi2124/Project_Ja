const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
app.use(express.json());
app.use(cors());

// ✅ Connect to MongoDB
mongoose.connect("mongodb://127.0.0.1:27017/Jai")
  .then(() => console.log("✅ Connected to MongoDB"))
  .catch((err) => console.error("❌ MongoDB connection error:", err));

// ===================== SCHEMAS =====================

// Employee Schema
const employeeSchema = new mongoose.Schema({
  empId: { type: String, required: true, unique: true },
  name: String,
  department: String,
  password: String,
});
const Employee = mongoose.model("Employee", employeeSchema);

// Task Schema
const taskSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  assignedTo: String, // empId of employee
  dueDate: Date,
  priority: { type: String, default: "Medium" },
  status: { type: String, default: "Assigned" }, // Assigned, In Progress, Completed
  machineId: String,
  createdAt: { type: Date, default: Date.now }
});
const Task = mongoose.model("Task", taskSchema);

// ===================== ROUTES =====================

// Root test
app.get("/", (req, res) => {
  res.json({ message: "API is working 🚀" });
});

// Register employee
app.post("/register", async (req, res) => {
  try {
    const { empId, name, department, password } = req.body;

    if (!empId || !name || !password) {
      return res.status(400).json({ message: "empId, name, and password are required" });
    }

    const existing = await Employee.findOne({ empId });
    if (existing) {
      return res.status(400).json({ message: "Employee ID already exists" });
    }

    const newEmp = new Employee({ empId, name, department, password });
    await newEmp.save();
    res.json(newEmp);
  } catch (err) {
    console.error("❌ Registration error:", err);
    res.status(500).json({ message: "Registration failed" });
  }
});

// Login / Verify employee
app.post("/verify", async (req, res) => {
  try {
    const { empId, password } = req.body;
    const employee = await Employee.findOne({ empId, password });

    if (!employee) {
      return res.status(401).json({ message: "Invalid Employee ID or Password" });
    }

    res.json(employee);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// ===================== TASK ROUTES =====================

// Get all tasks
app.get("/tasks", async (req, res) => {
  try {
    const tasks = await Task.find();
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch tasks" });
  }
});

// Get tasks by employeeId
app.get("/tasks/:empId", async (req, res) => {
  try {
    const tasks = await Task.find({ assignedTo: req.params.empId });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch tasks for employee" });
  }
});

// Create new task
app.post("/tasks", async (req, res) => {
  try {
    const { title, description, assignedTo, dueDate, priority, status, machineId } = req.body;

    if (!title || !assignedTo) {
      return res.status(400).json({ message: "Title and assignedTo are required" });
    }

    const newTask = new Task({ title, description, assignedTo, dueDate, priority, status, machineId });
    await newTask.save();

    res.json(newTask);
  } catch (err) {
    console.error("❌ Task creation error:", err);
    res.status(500).json({ message: "Failed to create task" });
  }
});

// Update task status
app.put("/tasks/:id", async (req, res) => {
  try {
    const updatedTask = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updatedTask);
  } catch (err) {
    res.status(500).json({ message: "Failed to update task" });
  }
});

// Delete task
app.delete("/tasks/:id", async (req, res) => {
  try {
    await Task.findByIdAndDelete(req.params.id);
    res.json({ message: "Task deleted" });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete task" });
  }
});

// ===================== SERVER =====================
const PORT = 4000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
