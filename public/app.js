const todoForm = document.getElementById('todoForm');
const todoInput = document.getElementById('todoInput');
const todoList = document.getElementById('todoList');

async function fetchTodos() {
  const res = await fetch('/api/todos');
  const data = await res.json();
  renderTodos(data);
}

function renderTodos(items) {
  todoList.innerHTML = '';

  for (const item of items) {
    const li = document.createElement('li');
    li.className = `todo-item ${item.done ? 'done' : ''}`;

    const text = document.createElement('span');
    text.className = 'text';
    text.textContent = item.text;

    const actions = document.createElement('div');
    actions.className = 'actions';

    const toggleButton = document.createElement('button');
    toggleButton.className = 'toggle-btn';
    toggleButton.textContent = item.done ? 'Geri al' : 'Tamamla';
    toggleButton.addEventListener('click', async () => {
      await fetch(`/api/todos/${item.id}/toggle`, { method: 'PATCH' });
      fetchTodos();
    });

    const deleteButton = document.createElement('button');
    deleteButton.className = 'delete-btn';
    deleteButton.textContent = 'Sil';
    deleteButton.addEventListener('click', async () => {
      await fetch(`/api/todos/${item.id}`, { method: 'DELETE' });
      fetchTodos();
    });

    actions.append(toggleButton, deleteButton);
    li.append(text, actions);
    todoList.appendChild(li);
  }
}

todoForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const text = todoInput.value.trim();
  if (!text) return;

  await fetch('/api/todos', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text })
  });

  todoInput.value = '';
  fetchTodos();
});

fetchTodos();
