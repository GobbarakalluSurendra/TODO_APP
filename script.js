const input = document.getElementById("taskInput");
const addBtn = document.getElementById("addBtn");
const taskList = document.getElementById("taskList");

// Load tasks from localStorage on page load
window.onload = loadTasks;

// Add task on button click
addBtn.addEventListener("click", addTask);

// Add task on Enter key
input.addEventListener("keypress", function(e) {
    if(e.key === "Enter") addTask();
});

function addTask() {
    const taskText = input.value.trim();
    if(taskText === "") return;

    const task = { text: taskText, completed: false };
    addTaskToDOM(task);
    saveTask(task);

    input.value = "";
}

function addTaskToDOM(task) {
    const li = document.createElement("li");
    li.textContent = task.text;

    if(task.completed) li.classList.add("completed");

    // Toggle completed
    li.addEventListener("click", () => {
        li.classList.toggle("completed");
        updateTaskInStorage(task.text, li.classList.contains("completed"));
    });

    // Delete button
    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "Delete";
    deleteBtn.className = "delete-btn";
    deleteBtn.onclick = (e) => {
        e.stopPropagation();
        li.remove();
        deleteTaskFromStorage(task.text);
    };

    li.appendChild(deleteBtn);
    taskList.appendChild(li);
}

// Save task to localStorage
function saveTask(task) {
    let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
    tasks.push(task);
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

// Load tasks from localStorage
function loadTasks() {
    const tasks = JSON.parse(localStorage.getItem("tasks")) || [];
    tasks.forEach(task => addTaskToDOM(task));
}

// Update completed state in localStorage
function updateTaskInStorage(taskText, completed) {
    let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
    tasks = tasks.map(t => t.text === taskText ? { ...t, completed } : t);
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

// Delete task from localStorage
function deleteTaskFromStorage(taskText) {
    let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
    tasks = tasks.filter(t => t.text !== taskText);
    localStorage.setItem("tasks", JSON.stringify(tasks));
}
