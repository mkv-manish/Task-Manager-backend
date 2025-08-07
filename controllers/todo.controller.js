const Todo = require('../models/todo.model');

// GET /api/todos/average-rating
exports.getAverageRating = async (req, res) => {
  try {
    const result = await Todo.aggregate([
      { $group: { _id: null, avgRating: { $avg: "$rating" } } }
    ]);
    const avgRating = result[0]?.avgRating || 0;
    res.json({ averageRating: avgRating });
  } catch (err) {
    res.status(500).json({ error: 'Failed to calculate average rating' });
  }
};

// GET /api/todos (user's todos)
exports.getTodos = async (req, res) => {
  try {
    const todos = await Todo.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json(todos);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch todos' });
  }
};

// POST /api/todos (create todo)
exports.createTodo = async (req, res) => {
  try {
    const { title } = req.body;
    const todo = new Todo({ title, user: req.user.id });
    await todo.save();
    res.status(201).json(todo);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create todo' });
  }
};

// PUT /api/todos/:id (update todo)
exports.updateTodo = async (req, res) => {
  try {
    const { title, completed, rating } = req.body;
    const todo = await Todo.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      { $set: { ...(title && { title }), ...(completed !== undefined && { completed }), ...(rating !== undefined && { rating }) } },
      { new: true }
    );
    if (!todo) return res.status(404).json({ error: 'Todo not found' });
    res.json(todo);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update todo' });
  }
};

// DELETE /api/todos/:id (delete todo)
exports.deleteTodo = async (req, res) => {
  try {
    const todo = await Todo.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    if (!todo) return res.status(404).json({ error: 'Todo not found' });
    res.json({ message: 'Todo deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete todo' });
  }
};
