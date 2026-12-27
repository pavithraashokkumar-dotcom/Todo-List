// Key used to store tasks in the browser's LocalStorage
const STORAGE_KEY = "todoTasks";

// Select DOM elements
const taskInput = document.getElementById("taskInput");
const addTaskBtn = document.getElementById("addTaskBtn");
const inputError = document.getElementById("inputError");
const remainingCount = document.getElementById("remainingCount");
const taskList = document.getElementById("taskList");
const emptyMessage = document.getElementById("emptyMessage");

// Load saved tasks when the page opens
let tasks = loadTasks();

// Save the tasks array to LocalStorage
function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    console.error("Could not save tasks to LocalStorage:", error);
  }
}

// Retrieve saved tasks from LocalStorage
function loadTasks() {
  try {
    const savedData = localStorage.getItem(STORAGE_KEY);

    if (!savedData) {
      return [];
    }

    const parsedData = JSON.parse(savedData);

    if (!Array.isArray(parsedData)) {
      return [];
    }

    return parsedData
      .filter(function (item) {
        return item && typeof item.text === "string" && item.text.trim() !== "";
      })
      .map(function (item) {
        return {
          text: item.text.trim(),
          completed: item.completed === true
        };
      });
  } catch (error) {
    console.error("Could not load tasks from LocalStorage:", error);
    return [];
  }
}

// Show or clear the validation message for empty input
function showError(message) {
  if (message) {
    inputError.textContent = message;
    inputError.classList.remove("hidden");
  } else {
    inputError.textContent = "";
    inputError.classList.add("hidden");
  }
}

// Update the count of remaining (unchecked) and completed (checked) tasks
function updateRemainingCount() {
  const remaining = tasks.filter(function (task) {
    return task.completed !== true;
  }).length;

  const completed = tasks.filter(function (task) {
    return task.completed === true;
  }).length;

  const taskWord = remaining === 1 ? "task" : "tasks";
  remainingCount.textContent = remaining + " " + taskWord + " remaining";
  remainingCount.title = completed + " completed";
}

// Show or hide the empty state message
function updateEmptyMessage() {
  if (tasks.length === 0) {
    emptyMessage.classList.remove("hidden");
  } else {
    emptyMessage.classList.add("hidden");
  }
}

// Render all tasks using safe DOM methods
function renderTasks() {
  // Safely clear existing list items before re-rendering
  while (taskList.firstChild) {
    taskList.removeChild(taskList.firstChild);
  }

  tasks.forEach(function (task, index) {
    // Create the list item
    const listItem = document.createElement("li");
    listItem.classList.add("task-item");

    if (task.completed) {
      listItem.classList.add("completed");
    }

    // Create label wrapping checkbox and task text
    const taskContent = document.createElement("label");
    taskContent.classList.add("task-content");

    // Create checkbox to mark a task as completed or undo it
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.classList.add("task-checkbox");
    checkbox.checked = task.completed;
    checkbox.setAttribute(
      "aria-label",
      task.completed
        ? "Undo completed task: " + task.text
        : "Mark task as completed: " + task.text
    );

    checkbox.addEventListener("change", function () {
      setTaskCompleted(index, checkbox.checked);
    });

    // Create span for the task text (textContent prevents HTML injection)
    const taskText = document.createElement("span");
    taskText.classList.add("task-text");
    taskText.textContent = task.text;

    taskContent.appendChild(checkbox);
    taskContent.appendChild(taskText);

    // Group action buttons neatly on the right
    const actions = document.createElement("div");
    actions.classList.add("task-actions");

    // Show an Undo button when a task is completed
    if (task.completed) {
      const undoBtn = document.createElement("button");
      undoBtn.type = "button";
      undoBtn.classList.add("undo-btn");
      undoBtn.textContent = "Undo";
      undoBtn.setAttribute("aria-label", "Undo completed task: " + task.text);

      undoBtn.addEventListener("click", function () {
        setTaskCompleted(index, false);
      });

      actions.appendChild(undoBtn);
    }

    // Create delete button for this task
    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.classList.add("delete-btn");
    deleteBtn.textContent = "Delete";
    deleteBtn.setAttribute("aria-label", "Delete task: " + task.text);

    deleteBtn.addEventListener("click", function () {
      deleteTask(index);
    });

    actions.appendChild(deleteBtn);

    // Put everything together and add to the list
    listItem.appendChild(taskContent);
    listItem.appendChild(actions);
    taskList.appendChild(listItem);
  });

  updateRemainingCount();
  updateEmptyMessage();
}

// Add a new task
function addTask() {
  const text = taskInput.value.trim();

  // Show a friendly message if the input is empty
  if (text === "") {
    showError("Please enter a task before adding.");
    taskInput.focus();
    return;
  }

  showError("");

  tasks.push({
    text: text,
    completed: false
  });

  saveTasks();
  renderTasks();

  taskInput.value = "";
  taskInput.focus();
}

// Update the completed status of a task (used by checkbox and Undo button)
function setTaskCompleted(index, isCompleted) {
  if (index < 0 || index >= tasks.length) {
    return;
  }

  tasks[index].completed = Boolean(isCompleted);
  saveTasks();
  renderTasks();
}

// Delete a task by its position in the array
function deleteTask(index) {
  if (index < 0 || index >= tasks.length) {
    return;
  }

  tasks.splice(index, 1);
  saveTasks();
  renderTasks();
}

// Listen for clicks on the Add Task button
addTaskBtn.addEventListener("click", addTask);

// Listen for the Enter key inside the input field
taskInput.addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    addTask();
  }
});

// Clear the validation message as soon as the user types
taskInput.addEventListener("input", function () {
  if (taskInput.value.trim() !== "") {
    showError("");
  }
});

// Display any saved tasks and the remaining count on initial page load
renderTasks();
