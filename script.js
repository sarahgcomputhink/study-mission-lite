const STORAGE_KEY = "study-mission-lite-tasks";

const taskForm = document.querySelector("#taskForm");
const taskNameInput = document.querySelector("#taskName");
const dueDateInput = document.querySelector("#dueDate");
const taskList = document.querySelector("#taskList");
const taskProgress = document.querySelector("#taskProgress");
const emptyMessage = document.querySelector("#emptyMessage");
const statusMessage = document.querySelector("#statusMessage");

let tasks = [];

try {
  const savedTasks = localStorage.getItem(STORAGE_KEY);
  if (savedTasks) {
    const parsedTasks = JSON.parse(savedTasks);
    if (!Array.isArray(parsedTasks)) {
      throw new TypeError("Saved tasks must be a list.");
    }
    tasks = parsedTasks;
  }
} catch (error) {
  console.error("Could not load saved study tasks.", error);
  statusMessage.textContent = "Saved tasks could not be loaded from this device.";
  statusMessage.hidden = false;
}

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    statusMessage.hidden = true;
  } catch (error) {
    console.error("Could not save study tasks.", error);
    statusMessage.textContent = "Your changes could not be saved on this device.";
    statusMessage.hidden = false;
  }
}

function isOverdue(task) {
  const today = new Date();
  const todayString = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  return task.dueDate < todayString;
}

function formatDueDate(dateString) {
  const [year, month, day] = dateString.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function renderTasks() {
  const sortedTasks = [...tasks].sort((first, second) =>
    first.dueDate.localeCompare(second.dueDate),
  );
  const completedCount = tasks.filter((task) => task.done).length;

  taskProgress.textContent = `${completedCount} of ${tasks.length} done`;
  taskList.replaceChildren();
  emptyMessage.hidden = tasks.length > 0;

  for (const task of sortedTasks) {
    const item = document.createElement("li");
    item.className = "task-item";
    if (task.done) item.classList.add("task-item--done");
    if (isOverdue(task)) item.classList.add("task-item--overdue");

    const checkbox = document.createElement("input");
    checkbox.className = "task-checkbox";
    checkbox.type = "checkbox";
    checkbox.checked = task.done;
    checkbox.setAttribute("aria-label", `Mark ${task.name} as done`);
    checkbox.addEventListener("change", () => {
      task.done = checkbox.checked;
      saveTasks();
      renderTasks();
    });

    const details = document.createElement("div");
    details.className = "task-item__details";

    const name = document.createElement("span");
    name.className = "task-item__name";
    name.textContent = task.name;

    const date = document.createElement("time");
    date.className = "task-item__date";
    date.dateTime = task.dueDate;
    date.textContent = formatDueDate(task.dueDate);

    details.append(name, date);
    item.append(checkbox, details);
    taskList.append(item);
  }
}

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = taskNameInput.value.trim();
  if (!name) return;

  tasks.push({
    name,
    dueDate: dueDateInput.value,
    done: false,
  });
  saveTasks();
  renderTasks();
  taskForm.reset();
  taskNameInput.focus();
});

renderTasks();
