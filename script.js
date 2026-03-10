import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, createUserWithEmailAndPassword, signInWithEmailAndPassword, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-auth.js";

// ==========================================
// PASTE YOUR FIREBASE CONFIG OBJECT HERE
// ==========================================
const firebaseConfig = {
    apiKey: "AIzaSyDuvUpeHeChrD-muRAA_D1uivos9LaCIow",
    authDomain: "todo-app2404.firebaseapp.com",
    projectId: "todo-app2404",
    storageBucket: "todo-app2404.firebasestorage.app",
    messagingSenderId: "918193312818",
    appId: "1:918193312818:web:4da1e57cac2e155a1c182b",
    measurementId: "G-VKV6ESYR0E"
};

// Initialize Firebase
let auth = null;
let googleProvider = null;
try {
    const app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    googleProvider = new GoogleAuthProvider();
} catch (e) {
    console.warn("Firebase config is missing or invalid. App will not function correctly until you provide keys.");
}

// State Management
let currentUser = null;
let tasks = [];
let currentEditTaskId = null;

// DOM Elements - Auth & App
const authContainer = document.getElementById("auth-container");
const appContainer = document.getElementById("app-container");
const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");
const showRegisterBtn = document.getElementById("showRegisterBtn");
const showLoginBtn = document.getElementById("showLoginBtn");
const authTitle = document.getElementById("authTitle");
const googleLoginBtn = document.getElementById("googleLoginBtn");

const loginUsername = document.getElementById("loginUsername");
const loginPassword = document.getElementById("loginPassword");
const regUsername = document.getElementById("regUsername");
const regPassword = document.getElementById("regPassword");
const regPasswordConfirm = document.getElementById("regPasswordConfirm");

const userProfileDisplay = document.getElementById("displayUsername");
const logoutBtn = document.getElementById("logoutBtn");

// DOM Elements - Navigation & Views
const navItems = document.querySelectorAll(".nav-item[data-view]");
const viewSections = document.querySelectorAll(".view-section");
const viewTitle = document.getElementById("viewTitle");
const currentDateDisplay = document.getElementById("currentDateDisplay");

// DOM Elements - Stats
const statTotal = document.getElementById("statTotal");
const statCompleted = document.getElementById("statCompleted");
const statPending = document.getElementById("statPending");

// DOM Elements - Forms & Lists
const quickAddBtn = document.getElementById("quickAddBtn");
const quickTaskInput = document.getElementById("quickTaskInput");
const quickTaskDay = document.getElementById("quickTaskDay");
const todayAddBtn = document.getElementById("todayAddBtn");
const todayTaskInput = document.getElementById("todayTaskInput");
const todayTaskList = document.getElementById("todayTaskList");
const weeklyGridCards = document.getElementById("weeklyGridCards");

// DOM Elements - Modal Edit
const editModal = document.getElementById("editModal");
const editTaskInput = document.getElementById("editTaskInput");
const cancelEditBtn = document.getElementById("cancelEditBtn");
const saveEditBtn = document.getElementById("saveEditBtn");

// Utilities
const getLocalISODate = (dateObj) => {
    const tzOffset = dateObj.getTimezoneOffset() * 60000;
    return new Date(dateObj.getTime() - tzOffset).toISOString().split('T')[0];
};
const getTodayStr = () => getLocalISODate(new Date());
const generateId = () => '_' + Math.random().toString(36).substr(2, 9);
const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Initialization
document.addEventListener("DOMContentLoaded", () => {
    setupDateDisplay();
    populateQuickAddDates();
    attachEventListeners();

    // Listen for Firebase Auth state changes
    if (auth) {
        onAuthStateChanged(auth, (user) => {
            if (user) {
                // User is signed in
                const displayName = user.displayName || user.email.split('@')[0];
                currentUser = user.uid; // Use UID for data scoping
                showApp(displayName);
            } else {
                // User is signed out
                showAuth();
            }
        });
    } else {
        showAuth();
        authTitle.textContent = "Error: Missing Firebase Keys";
    }
});

function showAuth() {
    appContainer.classList.add("hidden");
    authContainer.classList.remove("hidden");
    loginForm.classList.remove("hidden");
    registerForm.classList.add("hidden");
    authTitle.textContent = "Welcome to Elevate";
}

function showApp(username) {
    userProfileDisplay.textContent = username;
    authContainer.classList.add("hidden");
    appContainer.classList.remove("hidden");

    // Set Dashboard as active view on load
    navItems.forEach(n => n.classList.remove("active"));
    navItems[0].classList.add("active");
    viewSections.forEach(v => v.classList.remove("active"));
    document.getElementById("view-dashboard").classList.add("active");
    viewTitle.textContent = "Dashboard";

    loadTasks();
    renderAllViews();
}

// Auth Form Switching
showRegisterBtn.addEventListener("click", (e) => {
    e.preventDefault();
    loginForm.classList.add("hidden");
    registerForm.classList.remove("hidden");
    authTitle.textContent = "Create an Account";
});

showLoginBtn.addEventListener("click", (e) => {
    e.preventDefault();
    registerForm.classList.add("hidden");
    loginForm.classList.remove("hidden");
    authTitle.textContent = "Welcome to Elevate";
});

// Google Login
if (googleLoginBtn) {
    googleLoginBtn.addEventListener("click", async () => {
        if (!auth) return alert("Firebase keys not configured.");
        try {
            await signInWithPopup(auth, googleProvider);
            // onAuthStateChanged handles UI redirect
        } catch (error) {
            alert(`Google Sign-In failed: ${error.message}`);
        }
    });
}

// Register Logic (Email/Password)
registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!auth) return alert("Firebase keys not configured.");

    const email = regUsername.value.trim(); // Using the username field for email
    const password = regPassword.value;
    const confirm = regPasswordConfirm.value;

    if (password !== confirm) {
        alert("Passwords do not match!");
        return;
    }

    try {
        await createUserWithEmailAndPassword(auth, email, password);
        // User created and logged in automatically. 
        // onAuthStateChanged will handle UI.
        regUsername.value = "";
        regPassword.value = "";
        regPasswordConfirm.value = "";
    } catch (error) {
        alert(`Registration failed: ${error.message}`);
    }
});

// Login Logic (Email/Password)
loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!auth) return alert("Firebase keys not configured.");

    const email = loginUsername.value.trim();
    const password = loginPassword.value;

    try {
        await signInWithEmailAndPassword(auth, email, password);
        loginUsername.value = "";
        loginPassword.value = "";
    } catch (error) {
        alert("Invalid email or password.");
    }
});

// Logout Logic
logoutBtn.addEventListener("click", async () => {
    if (!auth) return;
    try {
        await signOut(auth);

        currentUser = null;
        tasks = []; // Clear tasks array from memory

        // Wipe DOM to prevent ghosts
        statTotal.textContent = "0";
        statCompleted.textContent = "0";
        statPending.textContent = "0";
        todayTaskList.innerHTML = "<li>Loading tasks...</li>";
        weeklyGridCards.innerHTML = "";
    } catch (error) {
        alert("Error signing out.");
    }
});

// Navigation
navItems.forEach(item => {
    item.addEventListener("click", () => {
        // Remove active from all nav items
        navItems.forEach(nav => nav.classList.remove("active"));
        item.classList.add("active");

        // Hide all views
        viewSections.forEach(section => section.classList.remove("active"));

        // Show target view
        const viewId = item.getAttribute("data-view");
        document.getElementById(`view-${viewId}`).classList.add("active");

        // Update Title
        viewTitle.textContent = item.querySelector("span").textContent;

        // Re-render specifically if needed
        renderAllViews();
    });
});

// Core Logic - Task Management
function loadTasks() {
    const savedTasks = localStorage.getItem(`elevate_tasks_${currentUser}`);
    if (savedTasks) {
        tasks = JSON.parse(savedTasks);
    } else {
        tasks = []; // Default empty
    }
}

function saveTasks() {
    localStorage.setItem(`elevate_tasks_${currentUser}`, JSON.stringify(tasks));
    renderAllViews();
}

function addTask(text, dateStr) {
    if (!text.trim()) return;
    const newTask = {
        id: generateId(),
        text: text.trim(),
        date: dateStr,
        completed: false,
        createdAt: new Date().toISOString()
    };
    tasks.push(newTask);
    saveTasks();
}

function toggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        saveTasks();
    }
}

function deleteTask(id) {
    tasks = tasks.filter(t => t.id !== id);
    saveTasks();
}

function openEditModal(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        currentEditTaskId = id;
        editTaskInput.value = task.text;
        editModal.classList.remove("hidden");
        editTaskInput.focus();
    }
}

function closeEditModal() {
    editModal.classList.add("hidden");
    currentEditTaskId = null;
    editTaskInput.value = "";
}

function saveEditedTask() {
    const newText = editTaskInput.value.trim();
    if (newText && currentEditTaskId) {
        const task = tasks.find(t => t.id === currentEditTaskId);
        if (task) {
            task.text = newText;
            saveTasks();
        }
    }
    closeEditModal();
}

// Rendering Views
function renderAllViews() {
    renderStats();
    renderTodayView();
    renderWeeklyView();
}

function renderStats() {
    statTotal.textContent = tasks.length;
    const completedCount = tasks.filter(t => t.completed).length;
    statCompleted.textContent = completedCount;
    statPending.textContent = tasks.length - completedCount;
}

function createTaskElement(task) {
    const li = document.createElement("li");
    li.className = `task-item ${task.completed ? 'completed' : ''}`;

    li.innerHTML = `
        <div class="task-content">
            <div class="checkbox" onclick="toggleTask('${task.id}')">
                <i class="fa-solid fa-check"></i>
            </div>
            <span class="task-text">${task.text}</span>
        </div>
        <div class="task-actions">
            <button class="action-btn edit" onclick="openEditModal('${task.id}')" title="Edit text">
                <i class="fa-solid fa-pen"></i>
            </button>
            <button class="action-btn delete" onclick="deleteTask('${task.id}')" title="Delete Task">
                <i class="fa-solid fa-trash"></i>
            </button>
        </div>
    `;
    return li;
}

function renderTodayView() {
    const todayStr = getTodayStr();
    const todayTasks = tasks.filter(t => t.date === todayStr);

    todayTaskList.innerHTML = "";
    if (todayTasks.length === 0) {
        todayTaskList.innerHTML = `<div class="empty-state">No tasks for today. Add one above!</div>`;
        return;
    }

    // Sort: pending first, completed last
    todayTasks.sort((a, b) => (a.completed === b.completed) ? 0 : a.completed ? 1 : -1);

    todayTasks.forEach(task => {
        todayTaskList.appendChild(createTaskElement(task));
    });
}

// Generates an array of Date objects for the next 6 days (including today)
function getNextSixDays() {
    const days = [];
    for (let i = 0; i < 6; i++) {
        const d = new Date();
        d.setDate(d.getDate() + i);
        days.push(d);
    }
    return days;
}

function populateQuickAddDates() {
    const nextDays = getNextSixDays();
    quickTaskDay.innerHTML = "";
    nextDays.forEach((d, index) => {
        const option = document.createElement("option");
        option.value = getLocalISODate(d);

        let label = `${daysOfWeek[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]}`;
        if (index === 0) label = "Today (" + label + ")";
        if (index === 1) label = "Tomorrow (" + label + ")";

        option.textContent = label;
        quickTaskDay.appendChild(option);
    });
}

function renderWeeklyView() {
    weeklyGridCards.innerHTML = "";
    const nextDays = getNextSixDays();
    const todayStr = getTodayStr();

    nextDays.forEach((dateObj, idx) => {
        const dateStr = getLocalISODate(dateObj);
        const isToday = dateStr === todayStr;

        // Filter tasks for this specific date string
        const dayTasks = tasks.filter(t => t.date === dateStr);
        dayTasks.sort((a, b) => (a.completed === b.completed) ? 0 : a.completed ? 1 : -1);

        const card = document.createElement("div");
        card.className = `day-card glass-card ${isToday ? 'today' : ''}`;

        let label = daysOfWeek[dateObj.getDay()];
        if (isToday) label = "Today";
        else if (idx === 1) label = "Tomorrow";

        const formattedDate = `${months[dateObj.getMonth()]} ${dateObj.getDate()}`;

        let tasksHTML = "";
        if (dayTasks.length === 0) {
            tasksHTML = `<div class="empty-state" style="padding: 20px 10px; font-size: 0.9em;">Clear schedule</div>`;
        } else {
            tasksHTML = `<ul class="day-task-list">`;
            dayTasks.forEach(task => {
                tasksHTML += `
                <li class="task-item ${task.completed ? 'completed' : ''}">
                    <div class="task-content" style="gap: 10px;">
                        <div class="checkbox" onclick="toggleTask('${task.id}')">
                            <i class="fa-solid fa-check"></i>
                        </div>
                        <span class="task-text">${task.text}</span>
                    </div>
                </li>`;
            });
            tasksHTML += `</ul>`;
        }

        card.innerHTML = `
            <div class="day-header">
                <h3>${label}</h3>
                <span class="day-date">${formattedDate}</span>
            </div>
            ${tasksHTML}
        `;

        weeklyGridCards.appendChild(card);
    });
}

// Event Listeners for Forms and Inputs
function attachEventListeners() {
    // Quick Add Dashboard
    quickAddBtn.addEventListener("click", () => {
        const val = quickTaskInput.value;
        const dateStr = quickTaskDay.value;
        addTask(val, dateStr);
        quickTaskInput.value = "";
    });

    quickTaskInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
            quickAddBtn.click();
        }
    });

    // Today View Add
    todayAddBtn.addEventListener("click", () => {
        const val = todayTaskInput.value;
        const dateStr = getTodayStr();
        addTask(val, dateStr);
        todayTaskInput.value = "";
    });

    todayTaskInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
            todayAddBtn.click();
        }
    });

    // Edit Modal
    cancelEditBtn.addEventListener("click", closeEditModal);
    saveEditBtn.addEventListener("click", saveEditedTask);
    editTaskInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") saveEditedTask();
        if (e.key === "Escape") closeEditModal();
    });
}

function setupDateDisplay() {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    currentDateDisplay.textContent = new Date().toLocaleDateString(undefined, options);
}
