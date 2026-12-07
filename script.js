// ============================================================
// Менеджер задач — динамическое веб-приложение на JavaScript DOM
// ============================================================

let tasks = [];
let currentFilter = 'all';

// DOM-элементы
const taskForm = document.getElementById('task-form');
const taskInput = document.getElementById('task-input');
const taskList = document.getElementById('task-list');
const emptyState = document.getElementById('empty-state');
const clearDoneBtn = document.getElementById('clear-done');
const statTotal = document.getElementById('stat-total');
const statActive = document.getElementById('stat-active');
const statDone = document.getElementById('stat-done');
const filterButtons = document.querySelectorAll('.filter');

// ---------- Загрузка / сохранение (LocalStorage) ----------
function loadTasks() {
    const saved = localStorage.getItem('tasks');
    tasks = saved ? JSON.parse(saved) : [];
}

function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// ---------- Отрисовка ----------
function renderTasks() {
    taskList.innerHTML = '';

    const filtered = tasks.filter(task => {
        if (currentFilter === 'active') return !task.done;
        if (currentFilter === 'done') return task.done;
        return true;
    });

    filtered.forEach(task => {
        const li = document.createElement('li');
        li.className = 'task-item' + (task.done ? ' done' : '');
        li.dataset.id = task.id;

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'task-checkbox';
        checkbox.checked = task.done;
        checkbox.addEventListener('change', () => toggleTask(task.id));

        const span = document.createElement('span');
        span.className = 'task-text';
        span.textContent = task.text;

        const delBtn = document.createElement('button');
        delBtn.className = 'task-delete';
        delBtn.textContent = '×';
        delBtn.title = 'Удалить задачу';
        delBtn.addEventListener('click', () => deleteTask(task.id));

        li.appendChild(checkbox);
        li.appendChild(span);
        li.appendChild(delBtn);
        taskList.appendChild(li);
    });

    emptyState.classList.toggle('visible', filtered.length === 0);
    updateStats();
}

function updateStats() {
    const total = tasks.length;
    const done = tasks.filter(t => t.done).length;
    const active = total - done;
    statTotal.textContent = total;
    statActive.textContent = active;
    statDone.textContent = done;
}

// ---------- Действия ----------
function addTask(text) {
    const trimmed = text.trim();
    if (!trimmed) return;
    tasks.push({ id: Date.now().toString(), text: trimmed, done: false });
    saveTasks();
    renderTasks();
}

function toggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    task.done = !task.done;
    saveTasks();
    renderTasks();
}

function deleteTask(id) {
    tasks = tasks.filter(t => t.id !== id);
    saveTasks();
    renderTasks();
}

function clearDone() {
    tasks = tasks.filter(t => !t.done);
    saveTasks();
    renderTasks();
}

// ---------- Обработчики ----------
taskForm.addEventListener('submit', e => {
    e.preventDefault();
    addTask(taskInput.value);
    taskInput.value = '';
    taskInput.focus();
});

clearDoneBtn.addEventListener('click', clearDone);

filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        filterButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.filter;
        renderTasks();
    });
});

// ---------- Инициализация ----------
loadTasks();
renderTasks();
console.log('Менеджер задач запущен. Задач загружено:', tasks.length);