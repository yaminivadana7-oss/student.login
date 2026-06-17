const API_BASE_URL = "http://localhost:5000/api";

const authSection = document.getElementById("auth-section");
const taskSection = document.getElementById("task-section");

const showLoginBtn = document.getElementById("show-login");
const showRegisterBtn = document.getElementById("show-register");

const loginForm = document.getElementById("login-form");
const registerForm = document.getElementById("register-form");
const taskForm = document.getElementById("task-form");

const logoutBtn = document.getElementById("logout-btn");
const taskList = document.getElementById("task-list");
const messageBox = document.getElementById("message-box");

const taskIdInput = document.getElementById("task-id");
const titleInput = document.getElementById("title");
const descriptionInput = document.getElementById("description");
const statusInput = document.getElementById("status");
const priorityInput = document.getElementById("priority");
const dueDateInput = document.getElementById("dueDate");
const formTitle = document.getElementById("form-title");
const taskSubmitBtn = document.getElementById("task-submit-btn");
const cancelEditBtn = document.getElementById("cancel-edit-btn");

function showMessage(text, type = "info") {
  const msg = document.createElement("div");
  msg.className = `message ${type}`;
  msg.innerText = text;
  messageBox.appendChild(msg);

  setTimeout(() => {
    msg.remove();
  }, 3000);
}

function saveToken(token) {
  localStorage.setItem("token", token);
}

function getToken() {
  return localStorage.getItem("token");
}

function removeToken() {
  localStorage.removeItem("token");
}

function showLoginForm() {
  loginForm.classList.remove("hidden");
  registerForm.classList.add("hidden");
  showLoginBtn.classList.add("active");
  showRegisterBtn.classList.remove("active");
}

function showRegisterForm() {
  registerForm.classList.remove("hidden");
  loginForm.classList.add("hidden");
  showRegisterBtn.classList.add("active");
  showLoginBtn.classList.remove("active");
}

showLoginBtn.addEventListener("click", showLoginForm);
showRegisterBtn.addEventListener("click", showRegisterForm);

registerForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const name = document.getElementById("register-name").value.trim();
  const email = document.getElementById("register-email").value.trim();
  const password = document.getElementById("register-password").value.trim();

  try {
    const res = await fetch(`${API_BASE_URL}/users/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ name, email, password })
    });

    const data = await res.json();

    if (!res.ok) {
      showMessage(data.message || "Registration failed", "error");
      return;
    }

    showMessage("Registration successful. Please login.", "success");
    registerForm.reset();
    showLoginForm();
  } catch (error) {
    showMessage("Server error during registration", "error");
  }
});

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const email = document.getElementById("login-email").value.trim();
  const password = document.getElementById("login-password").value.trim();

  try {
    const res = await fetch(`${API_BASE_URL}/users/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ email, password })
    });

    const data = await res.json();

    if (!res.ok) {
      showMessage(data.message || "Login failed", "error");
      return;
    }

    saveToken(data.token);
    showMessage("Login successful", "success");
    loginForm.reset();
    showTaskSection();
    fetchTasks();
  } catch (error) {
    showMessage("Server error during login", "error");
  }
});

logoutBtn.addEventListener("click", () => {
  removeToken();
  authSection.classList.remove("hidden");
  taskSection.classList.add("hidden");
  showMessage("Logged out successfully", "info");
});

function showTaskSection() {
  authSection.classList.add("hidden");
  taskSection.classList.remove("hidden");
}

async function fetchTasks() {
  try {
    const res = await fetch(`${API_BASE_URL}/tasks`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${getToken()}`
      }
    });

    const data = await res.json();

    if (!res.ok) {
      showMessage(data.message || "Failed to fetch tasks", "error");
      return;
    }

    renderTasks(data);
  } catch (error) {
    showMessage("Server error while fetching tasks", "error");
  }
}

function renderTasks(tasks) {
  taskList.innerHTML = "";

  if (!tasks.length) {
    taskList.innerHTML = "<p>No tasks found.</p>";
    return;
  }

  tasks.forEach((task) => {
    const taskCard = document.createElement("div");
    taskCard.className = "task-item";

    taskCard.innerHTML = `
      <h4>${task.title}</h4>
      <p><strong>Description:</strong> ${task.description || "No description"}</p>
      <p><strong>Status:</strong> ${task.status}</p>
      <p><strong>Priority:</strong> ${task.priority}</p>
      <p><strong>Due Date:</strong> ${
        task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "No due date"
      }</p>
      <div class="task-actions">
        <button class="edit-btn" onclick='editTask(${JSON.stringify(task)})'>Edit</button>
        <button class="delete-btn" onclick='deleteTask("${task._id}")'>Delete</button>
        <button class="${task.status === "completed" ? "pending-btn" : "complete-btn"}"
          onclick='toggleTaskStatus("${task._id}", "${task.status}")'>
          ${task.status === "completed" ? "Mark Pending" : "Mark Completed"}
        </button>
      </div>
    `;

    taskList.appendChild(taskCard);
  });
}

taskForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const taskData = {
    title: titleInput.value.trim(),
    description: descriptionInput.value.trim(),
    status: statusInput.value,
    priority: priorityInput.value,
    dueDate: dueDateInput.value || null
  };

  const taskId = taskIdInput.value;

  try {
    let res;

    if (taskId) {
      res = await fetch(`${API_BASE_URL}/tasks/${taskId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getToken()}`
        },
        body: JSON.stringify(taskData)
      });
    } else {
      res = await fetch(`${API_BASE_URL}/tasks`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getToken()}`
        },
        body: JSON.stringify(taskData)
      });
    }

    const data = await res.json();

    if (!res.ok) {
      showMessage(data.message || "Task operation failed", "error");
      return;
    }

    showMessage(taskId ? "Task updated successfully" : "Task created successfully", "success");
    resetTaskForm();
    fetchTasks();
  } catch (error) {
    showMessage("Server error while saving task", "error");
  }
});

function editTask(task) {
  taskIdInput.value = task._id;
  titleInput.value = task.title;
  descriptionInput.value = task.description || "";
  statusInput.value = task.status;
  priorityInput.value = task.priority;
  dueDateInput.value = task.dueDate ? task.dueDate.split("T")[0] : "";

  formTitle.innerText = "Edit Task";
  taskSubmitBtn.innerText = "Update Task";
  cancelEditBtn.classList.remove("hidden");
}

cancelEditBtn.addEventListener("click", resetTaskForm);

function resetTaskForm() {
  taskForm.reset();
  taskIdInput.value = "";
  formTitle.innerText = "Add New Task";
  taskSubmitBtn.innerText = "Add Task";
  cancelEditBtn.classList.add("hidden");
}

async function deleteTask(taskId) {
  if (!confirm("Are you sure you want to delete this task?")) return;

  try {
    const res = await fetch(`${API_BASE_URL}/tasks/${taskId}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${getToken()}`
      }
    });

    const data = await res.json();

    if (!res.ok) {
      showMessage(data.message || "Failed to delete task", "error");
      return;
    }

    showMessage("Task deleted successfully", "success");
    fetchTasks();
  } catch (error) {
    showMessage("Server error while deleting task", "error");
  }
}

async function toggleTaskStatus(taskId, currentStatus) {
  const newStatus = currentStatus === "completed" ? "pending" : "completed";

  try {
    const res = await fetch(`${API_BASE_URL}/tasks/${taskId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${getToken()}`
      },
      body: JSON.stringify({ status: newStatus })
    });

    const data = await res.json();

    if (!res.ok) {
      showMessage(data.message || "Failed to update status", "error");
      return;
    }

    showMessage(`Task marked as ${newStatus}`, "success");
    fetchTasks();
  } catch (error) {
    showMessage("Server error while updating status", "error");
  }
}

window.onload = () => {
  const token = getToken();

  if (token) {
    showTaskSection();
    fetchTasks();
  } else {
    authSection.classList.remove("hidden");
    taskSection.classList.add("hidden");
    showLoginForm();
  }
};
