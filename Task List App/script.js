// Get HTML Elemnts
const taskform = document.getElementById("taskform");
const taskInput = document.getElementById("taskInput");
const taskList = document.getElementById("taskList");
const emptyMessage = document.getElementById("emptyMessage");
const remainingCount = document.getElementById("remainingCount");
const clearCompletedBtn = document.getElementById("clearCompleted");
const filterButtons = document.querySelectorAll(".filter-btn");

// Tasks Array
let tasks = JSON.parse(localStorage.getItem("myTasks")) || [];

let currentFilter = "all";

// Save Tasks in Local Storage
function saveTasks() {
    localStorage.setItem("myTasks", JSON.stringify(tasks));
}

// Display Tasks
function renderTasks() {

    taskList.innerHTML = "";

    const filteredTasks = tasks.filter((task) => {

        if (currentFilter === "active") {
            return !task.completed;
        }
        if (currentFilter === "completed") {
            return task.completed;

        }
        return true;
    });

    filteredTasks.forEach((task) => {

        const li = document.createElement("li");

        li.className = `task-item ${task.completed ? "completed" : ""}`;

        // Create Checkbox
        const checkbox = document.createElement("input");

        checkbox.type = "checkbox";
        checkbox.checked = task.completed;

        checkbox.addEventListener("change", () => {
            toggleTask(task.id);


        });

        

        // Create Task Text
        const span = document.createElement("span");

        span.className = "task-text";
        span.textContent = task.text;

        // Create Delete Button
        const deleteButton = document.createElement("button");

        deleteButton.className = "delete-btn";
        deleteButton.textContent = "حذف";

        deleteButton.addEventListener("click", () => {
            deleteTask(task.id);
        });

        li.append(checkbox, span, deleteButton);

        taskList.appendChild(li);

    });

    // Empty Message
    emptyMessage.style.display =
    filteredTasks.length === 0 ? "block" : "none";

    // Remaining Tasks Count
    remainingCount.textContent =
    tasks.filter((task) => !task.completed).length;

}

// Add New Task
function addTask(text) {

    const newTask = {
        id: Date.now(),
        text: text,
        completed: false
    };

    tasks.push(newTask);

    saveTasks();
    renderTasks();

}

// Completed Task
function toggleTask(id) {

    tasks = tasks.map((task) => {

        if (task.id === id) {
            return {
                ...task,
                completed: !task.completed
            };
        }

        return task;
    });

    saveTasks();
    renderTasks();
}

// Delete Task
function deleteTask(id) {
    tasks = tasks.filter((task) => task.id !== id);

    saveTasks();
    renderTasks();
}

// submit Form Event
taskform.addEventListener("submit", (event) => {

    event.preventDefault();

    const taskText = taskInput.value.trim();

    if(taskText === "") {
        taskInput.focus();
        return;
    }

    addTask(taskText);

    taskInput.value = "";

    taskInput.focus();
});

// Filter Tasks
filterButtons.forEach((button) => {

    button.addEventListener("click", () => {

        currentFilter = button.dataset.filter;

        filterButtons.forEach((filterButton) => {
            filterButton.classList.remove("active");
        });

        button.classList.add("active");

        renderTasks();
    });
});

// Delete Completed Tasks
clearCompletedBtn.addEventListener("click", () => {

    tasks = tasks.filter((task) => !task.completed);

    saveTasks();
    renderTasks();
});

// Initial Display
renderTasks();