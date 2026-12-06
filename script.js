// TaskFlow: CRUD, localStorage, filters and delegated event handling.
const KEY = "taskflow-tasks-v1";
const form = document.getElementById("taskForm");
const input = document.getElementById("taskInput");
const list = document.getElementById("taskList");
const empty = document.getElementById("emptyState");
const message = document.getElementById("message");
const filters = document.querySelector(".filters");
let tasks = loadTasks();
let currentFilter = "all";

function loadTasks() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(data) ? data : [];
  } catch { return []; }
}
function saveTasks() {
  try { localStorage.setItem(KEY, JSON.stringify(tasks)); }
  catch { message.textContent = "Could not save tasks in this browser."; }
}
function visibleTasks() {
  if (currentFilter === "active") return tasks.filter(t => !t.completed);
  if (currentFilter === "completed") return tasks.filter(t => t.completed);
  return tasks;
}
function updateCounts() {
  const active = tasks.filter(t => !t.completed).length;
  const completed = tasks.length - active;
  document.getElementById("remainingCount").textContent = active;
  document.getElementById("allCount").textContent = tasks.length;
  document.getElementById("activeCount").textContent = active;
  document.getElementById("completedCount").textContent = completed;
  document.getElementById("totalLabel").textContent = `${tasks.length} ${tasks.length === 1 ? "task" : "tasks"} total`;
  document.getElementById("clearCompleted").disabled = completed === 0;
}
function render() {
  list.replaceChildren();
  visibleTasks().forEach(task => {
    const li = document.createElement("li");
    li.className = `task${task.completed ? " done" : ""}`;
    li.dataset.id = task.id;
    const check = document.createElement("input");
    check.type = "checkbox"; check.checked = task.completed;
    check.dataset.action = "toggle"; check.setAttribute("aria-label", "Toggle task completion");
    const text = document.createElement("span");
    text.className = "task-text"; text.textContent = task.text;
    const actions = document.createElement("div"); actions.className = "actions";
    const edit = document.createElement("button");
    edit.type = "button"; edit.dataset.action = "edit"; edit.textContent = "✎"; edit.title = "Edit task"; edit.setAttribute("aria-label", "Edit task");
    const del = document.createElement("button");
    del.type = "button"; del.dataset.action = "delete"; del.textContent = "×"; del.title = "Delete task"; del.className = "delete"; del.setAttribute("aria-label", "Delete task");
    actions.append(edit, del); li.append(check, text, actions); list.append(li);
  });
  const shown = visibleTasks().length;
  empty.hidden = shown !== 0;
  if (tasks.length === 0) {
    document.getElementById("emptyTitle").textContent = "Your list is clear.";
    document.getElementById("emptyText").textContent = "Add a task above and make today count.";
  } else if (shown === 0 && currentFilter === "active") {
    document.getElementById("emptyTitle").textContent = "All caught up!";
    document.getElementById("emptyText").textContent = "There are no active tasks right now.";
  } else if (shown === 0) {
    document.getElementById("emptyTitle").textContent = "Nothing completed yet.";
    document.getElementById("emptyText").textContent = "Completed tasks will appear here.";
  }
  updateCounts();
}
form.addEventListener("submit", event => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) { message.textContent = "Please enter a task."; input.focus(); return; }
  tasks.unshift({id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()), text, completed:false});
  saveTasks(); render(); form.reset(); message.textContent = ""; input.focus();
});
// Delegated click handler manages edit and delete actions for all task rows.
list.addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const row = button.closest(".task");
  const task = tasks.find(t => t.id === row?.dataset.id);
  if (!task) return;
  if (button.dataset.action === "delete") {
    tasks = tasks.filter(t => t.id !== task.id);
    saveTasks(); render();
  } else if (button.dataset.action === "edit") {
    const edited = prompt("Edit your task:", task.text);
    if (edited === null) return;
    if (!edited.trim()) { alert("A task cannot be empty."); return; }
    task.text = edited.trim(); saveTasks(); render();
  }
});
// Delegated change handler updates completion state.
list.addEventListener("change", event => {
  if (!event.target.matches('input[data-action="toggle"]')) return;
  const row = event.target.closest(".task");
  const task = tasks.find(t => t.id === row?.dataset.id);
  if (!task) return;
  task.completed = event.target.checked; saveTasks(); render();
});
filters.addEventListener("click", event => {
  const button = event.target.closest("button[data-filter]");
  if (!button) return;
  currentFilter = button.dataset.filter;
  filters.querySelectorAll(".filter").forEach(b => {
    const active = b === button;
    b.classList.toggle("active", active); b.setAttribute("aria-pressed", String(active));
  });
  render();
});
document.getElementById("clearCompleted").addEventListener("click", () => {
  tasks = tasks.filter(t => !t.completed); saveTasks(); render();
});
document.getElementById("year").textContent = new Date().getFullYear();
render();
