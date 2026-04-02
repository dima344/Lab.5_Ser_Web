require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const Note = require('./models/Note');

const app = express();

// Налаштування CORS (для майбутнього зв'язку з фронтендом)
app.use(cors());
// Парсинг JSON
app.use(express.json());

// Підключення до MongoDB Atlas
mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log('✅ Connected to MongoDB Atlas'))
    .catch(err => console.error('❌ Connection error:', err));

// Функція для перевірки валідності ObjectId
const isValidId = (id) => mongoose.isValidObjectId(id);

// --- REST API МАРШРУТИ ---

// 1. Створити нову замітку (POST)
app.post('/notes', async (req, res) => {
    try {
        const { title, text } = req.body;
        if (!title || !text) {
            return res.status(400).json({ error: "title and text are required" });
        }
        const note = new Note({ title, text });
        await note.save();
        res.status(201).json(note);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 2. Отримати всі замітки (GET)
app.get('/notes', async (req, res) => {
    try {
        // Сортуємо від найновіших до найстаріших
        const notes = await Note.find().sort({ createdAt: -1 });
        res.json(notes);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 3. Отримати одну замітку за ID (GET)
app.get('/notes/:id', async (req, res) => {
    if (!isValidId(req.params.id)) {
        return res.status(400).json({ error: "Invalid ObjectId" });
    }
    try {
        const note = await Note.findById(req.params.id);
        if (!note) return res.status(404).json({ error: "Note not found" });
        res.json(note);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 4. Оновити замітку (PUT)
app.put('/notes/:id', async (req, res) => {
    if (!isValidId(req.params.id)) {
        return res.status(400).json({ error: "Invalid ObjectId" });
    }
    try {
        const { title, text } = req.body;
        const updatedNote = await Note.findByIdAndUpdate(
            req.params.id,
            { title, text },
            { new: true } // Повертає оновлений документ
        );
        if (!updatedNote) return res.status(404).json({ error: "Note not found" });
        res.json(updatedNote);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 5. Видалити замітку (DELETE)
app.delete('/notes/:id', async (req, res) => {
    if (!isValidId(req.params.id)) {
        return res.status(400).json({ error: "Invalid ObjectId" });
    }
    try {
        const deletedNote = await Note.findByIdAndDelete(req.params.id);
        if (!deletedNote) return res.status(404).json({ error: "Note not found" });
        res.status(204).send();
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Запуск сервера
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 Server is running on port ${PORT}`);
});