const form = document.querySelector('#todo-form');
const input = document.querySelector('#todo-input');
const list = document.querySelector('#todo-list');
const statusText = document.querySelector('#todo-status');
const clearCompletedButton = document.querySelector('#clear-completed');
const clearAllButton = document.querySelector('#clear-all');
const itemTemplate = document.querySelector('#todo-item-template');
const filterButtons = document.querySelectorAll('.filter-btn');
const emptyState = document.querySelector('#empty-state');
const progressValue = document.querySelector('#progress-value');
const progressBarFill = document.querySelector('#progress-bar-fill');

const STORAGE_KEY = 'simple-todolist-items';

let currentFilter = 'all';
let todos = loadTodos();

renderTodos();

form.addEventListener('submit', (event) => {
  event.preventDefault();

  const text = input.value.trim();
  if (!text) {
    input.focus();
    return;
  }

  todos.unshift({
    id: createTodoId(),
    text,
    completed: false,
    createdAt: new Date().toISOString(),
  });

  input.value = '';
  saveTodos();
  renderTodos();
  input.focus();
});

clearCompletedButton.addEventListener('click', () => {
  todos = todos.filter((todo) => !todo.completed);
  saveTodos();
  renderTodos();
});

clearAllButton.addEventListener('click', () => {
  todos = [];
  saveTodos();
  renderTodos();
});

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    currentFilter = button.dataset.filter;
    renderTodos();
  });
});

function renderTodos() {
  const visibleTodos = todos.filter(matchesCurrentFilter);
  const completedCount = todos.filter((todo) => todo.completed).length;
  const remainingCount = todos.length - completedCount;
  const progressPercent = todos.length === 0 ? 0 : Math.round((completedCount / todos.length) * 100);

  list.innerHTML = '';
  progressValue.textContent = `${progressPercent}%`;
  progressBarFill.style.width = `${progressPercent}%`;

  filterButtons.forEach((button) => {
    button.classList.toggle('active', button.dataset.filter === currentFilter);
  });

  if (todos.length === 0) {
    statusText.textContent = 'Bạn chưa có công việc nào. Hãy thêm việc đầu tiên.';
    clearCompletedButton.disabled = true;
    clearAllButton.disabled = true;
    emptyState.hidden = false;
    return;
  }

  emptyState.hidden = visibleTodos.length > 0;
  clearCompletedButton.disabled = completedCount === 0;
  clearAllButton.disabled = todos.length === 0;

  statusText.textContent = `Tổng ${todos.length} việc • Còn ${remainingCount} • Hoàn thành ${completedCount}`;

  if (visibleTodos.length === 0) {
    emptyState.hidden = false;
    emptyState.querySelector('h2').textContent = 'Không có mục phù hợp';
    emptyState.querySelector('p').textContent = 'Hãy đổi bộ lọc hoặc thêm công việc mới.';
    return;
  }

  emptyState.querySelector('h2').textContent = 'Chưa có công việc nào';
  emptyState.querySelector('p').textContent = 'Hãy thêm việc đầu tiên để bắt đầu quản lý danh sách của bạn.';

  visibleTodos.forEach((todo) => {
    const item = itemTemplate.content.firstElementChild.cloneNode(true);
    const checkbox = item.querySelector('.todo-checkbox');
    const text = item.querySelector('.todo-text');
    const badge = item.querySelector('.todo-badge');
    const deleteButton = item.querySelector('.delete-btn');

    text.textContent = todo.text;
    badge.textContent = todo.completed ? 'Đã xong' : 'Đang làm';
    checkbox.checked = todo.completed;
    item.classList.toggle('completed', todo.completed);

    checkbox.addEventListener('change', () => {
      todo.completed = checkbox.checked;
      saveTodos();
      renderTodos();
    });

    deleteButton.addEventListener('click', () => {
      todos = todos.filter((currentTodo) => currentTodo.id !== todo.id);
      saveTodos();
      renderTodos();
    });

    list.appendChild(item);
  });
}

function matchesCurrentFilter(todo) {
  if (currentFilter === 'active') {
    return !todo.completed;
  }

  if (currentFilter === 'completed') {
    return todo.completed;
  }

  return true;
}

function loadTodos() {
  try {
    const savedTodos = localStorage.getItem(STORAGE_KEY);
    const parsedTodos = savedTodos ? JSON.parse(savedTodos) : [];

    return parsedTodos.map((todo) => ({
      id: todo.id ?? createTodoId(),
      text: todo.text ?? '',
      completed: Boolean(todo.completed),
      createdAt: todo.createdAt ?? new Date().toISOString(),
    }));
  } catch {
    return [];
  }
}

function saveTodos() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function createTodoId() {
  if (window.crypto?.randomUUID) {
    return window.crypto.randomUUID();
  }

  return `todo-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}
