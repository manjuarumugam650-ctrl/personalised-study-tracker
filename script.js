
// StudyFlow - Personalized Study Tracker

let subjects = JSON.parse(localStorage.getItem("subjects")) || [];
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

let todayKey = new Date().toDateString();

let studyData = JSON.parse(localStorage.getItem("studyData")) || {};

if (studyData.date !== todayKey) {
    studyData = {
        date: todayKey,
        seconds: 0
    };
}

let dailyGoal = Number(localStorage.getItem("dailyGoal")) || 4;

let timeLeft = 25 * 60;
let timerInterval = null;
let running = false;

// Save data
function saveData() {
    localStorage.setItem("subjects", JSON.stringify(subjects));
    localStorage.setItem("tasks", JSON.stringify(tasks));
    localStorage.setItem("studyData", JSON.stringify(studyData));
}

// Display current date
document.getElementById("today").innerText =
    new Date().toDateString();

// Add Subject
function addSubject() {
    let input = document.getElementById("subjectInput");
    let name = input.value.trim();

    if (name === "") {
        alert("Please enter a subject name!");
        return;
    }

    if (subjects.some(s => s.toLowerCase() === name.toLowerCase())) {
        alert("Subject already exists!");
        return;
    }

    subjects.push(name);
    input.value = "";

    saveData();
    renderAll();
}

// Display Subjects
function renderSubjects() {
    let list = document.getElementById("subjectList");
    let select = document.getElementById("taskSubject");

    list.innerHTML = "";
    select.innerHTML = '<option value="">Select Subject</option>';

    subjects.forEach((subject, index) => {
        let card = document.createElement("div");
        card.className = "subject-card";

        let heading = document.createElement("h3");
        heading.textContent = "📘 " + subject;

        let count = document.createElement("p");
        count.textContent =
            tasks.filter(t => t.subject === subject).length +
            " study tasks";

        let button = document.createElement("button");
        button.className = "delete-btn";
        button.textContent = "Delete";
        button.onclick = () => deleteSubject(index);

        card.append(heading, count, button);
        list.appendChild(card);

        let option = document.createElement("option");
        option.value = subject;
        option.textContent = subject;
        select.appendChild(option);
    });
}

// Delete Subject
function deleteSubject(index) {
    if (confirm("Delete this subject and its tasks?")) {
        let subject = subjects[index];

        subjects.splice(index, 1);
        tasks = tasks.filter(t => t.subject !== subject);

        saveData();
        renderAll();
    }
}

// Add Task
function addTask() {
    let input = document.getElementById("taskInput");
    let subject = document.getElementById("taskSubject").value;
    let name = input.value.trim();

    if (name === "" || subject === "") {
        alert("Enter a task and select a subject!");
        return;
    }

    tasks.push({
        name: name,
        subject: subject,
        completed: false
    });

    input.value = "";

    saveData();
    renderAll();
}

// Display Tasks
function renderTasks() {
    let list = document.getElementById("taskList");
    list.innerHTML = "";

    tasks.forEach((task, index) => {
        let item = document.createElement("div");
        item.className = "task-item";

        let label = document.createElement("label");

        let checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;

        checkbox.onchange = () => {
            tasks[index].completed = checkbox.checked;
            saveData();
            renderAll();
        };

        let name = document.createElement("span");
        name.textContent = task.name;

        if (task.completed) {
            name.className = "completed";
        }

        label.append(checkbox, name);

        let info = document.createElement("small");
        info.textContent = task.subject;

        let remove = document.createElement("button");
        remove.className = "delete-btn";
        remove.textContent = "Delete";

        remove.onclick = () => {
            tasks.splice(index, 1);
            saveData();
            renderAll();
        };

        item.append(label, info, remove);
        list.appendChild(item);
    });
}

// Update Dashboard
function updateDashboard() {
    let completed = tasks.filter(t => t.completed).length;
    let pending = tasks.length - completed;

    document.getElementById("subjectCount").innerText =
        subjects.length;

    document.getElementById("completedCount").innerText =
        completed;

    document.getElementById("pendingCount").innerText =
        pending;

    let hours = studyData.seconds / 3600;

    document.getElementById("studyHours").innerText =
        hours.toFixed(1);

    let percentage = tasks.length === 0
        ? 0
        : Math.round((completed / tasks.length) * 100);

    document.getElementById("progressBar").style.width =
        percentage + "%";

    document.getElementById("progressText").innerText =
        percentage + "% Completed";

    document.getElementById("goalInput").value = dailyGoal;

    document.getElementById("goalStatus").innerText =
        "Daily goal: " + dailyGoal +
        " hours | Studied: " + hours.toFixed(2) + " hours";
}

// Save Daily Goal
function saveGoal() {
    let value = Number(document.getElementById("goalInput").value);

    if (!Number.isFinite(value) || value < 1 || value > 24) {
        alert("Please enter a goal between 1 and 24 hours.");
        return;
    }

    dailyGoal = value;
    localStorage.setItem("dailyGoal", dailyGoal);

    updateDashboard();
    alert("Daily study goal saved!");
}

// Timer Display
function displayTimer() {
    let minutes = Math.floor(timeLeft / 60);
    let seconds = timeLeft % 60;

    document.getElementById("timerDisplay").innerText =
        String(minutes).padStart(2, "0") + ":" +
        String(seconds).padStart(2, "0");
}

// Start Timer
function startTimer() {
    if (running) return;

    if (timeLeft <= 0) {
        alert("Please reset the timer first!");
        return;
    }

    running = true;

    timerInterval = setInterval(() => {
        timeLeft--;

        // Record actual study time
        studyData.seconds++;
        saveData();
        updateDashboard();
        displayTimer();

        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            timerInterval = null;
            running = false;

            alert("Great job! You completed a study session! 🎉");
        }
    }, 1000);
}

// Pause Timer
function pauseTimer() {
    clearInterval(timerInterval);
    timerInterval = null;
    running = false;
}

// Reset Timer
function resetTimer() {
    pauseTimer();
    timeLeft = 25 * 60;
    displayTimer();
}

// Render Everything
function renderAll() {
    renderSubjects();
    renderTasks();
    updateDashboard();
}

// Initial Setup
renderAll();
displayTimer();
