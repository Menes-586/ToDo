const express = require('express');
const path = require('path');

const app = express();
const port = process.env.PORT || 8080;
const host = '0.0.0.0';

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

let todos = [];
let nextId = 1;

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api/todos', (_req, res) => {
  res.json(todos);
});

app.post('/api/todos', (req, res) => {
  const text = (req.body?.text || '').trim();

  if (!text) {
    return res.status(400).json({ message: 'text is required' });
  }

  const todo = {
    id: nextId++,
    text,
    done: false,
    createdAt: new Date().toISOString()
  };

  todos.unshift(todo);
  return res.status(201).json(todo);
});

app.patch('/api/todos/:id/toggle', (req, res) => {
  const id = Number(req.params.id);
  const todo = todos.find((item) => item.id === id);

  if (!todo) {
    return res.status(404).json({ message: 'todo not found' });
  }

  todo.done = !todo.done;
  return res.json(todo);
});

app.delete('/api/todos/:id', (req, res) => {
  const id = Number(req.params.id);
  const before = todos.length;
  todos = todos.filter((item) => item.id !== id);

  if (todos.length === before) {
    return res.status(404).json({ message: 'todo not found' });
  }

  return res.status(204).send();
});

app.listen(port, host, () => {
  console.log(`Todo app is running on http://${host}:${port}`);
});
