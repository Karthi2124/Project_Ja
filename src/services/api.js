export const API_BASE_URL = "http://192.168.1.4:4000";

// ✅ Helper function for all API calls
async function request(url, options = {}) {
  try {
    const res = await fetch(url, {
      headers: { "Content-Type": "application/json", ...(options.headers || {}) },
      ...options,
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(errText || "Request failed");
    }

    return res.json();
  } catch (err) {
    console.error("❌ API Error:", err.message);
    throw err;
  }
}

export const apiService = {
  // Register Employee
  registerEmployee(empId, name, department, password) {
    return request(`${API_BASE_URL}/register`, {
      method: "POST",
      body: JSON.stringify({ empId, name, department, password }),
    });
  },

  // Login Employee
  verifyEmployee(empId, password) {
    return request(`${API_BASE_URL}/verify`, {
      method: "POST",
      body: JSON.stringify({ empId, password }),
    });
  },

  // Get tasks (all or filter by employeeId)
  getTasks(employeeId) {
    const url = employeeId
      ? `${API_BASE_URL}/tasks?employeeId=${employeeId}`
      : `${API_BASE_URL}/tasks`;
    return request(url);
  },

  // Get single task
  getTaskById(id) {
    return request(`${API_BASE_URL}/tasks/${id}`);
  },

  // Create task
  createTask(taskData) {
    return request(`${API_BASE_URL}/tasks`, {
      method: "POST",
      body: JSON.stringify(taskData),
    });
  },

  // Update task (e.g., change status)
  updateTask(id, updates) {
    return request(`${API_BASE_URL}/tasks/${id}`, {
      method: "PUT",
      body: JSON.stringify(updates),
    });
  },

  // Delete task
  deleteTask(id) {
    return request(`${API_BASE_URL}/tasks/${id}`, {
      method: "DELETE",
    });
  },
};
