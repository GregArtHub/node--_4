const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const app = express();
const port = 3000;
// Инициализация БД
const db = new sqlite3.Database(':memory:');
db.serialize(() => {
db.run("CREATE TABLE urls (id INTEGER PRIMARY KEY, original TEXT, short TEXT)");
});
// Генерация случайного короткого идентификатора
function generateShortCode() {
return Math.random().toString(36).substring(2, 8);
}
// Middleware для парсинга URL-encoded тел запросов
app.use(express.urlencoded({ extended: true }));
// Создание короткого URL
app.post('/create', (req, res) => {
const originalUrl = req.body.url;
if (!originalUrl) {
return res.status(400).send('URL is required');
}
const shortCode = generateShortCode();
db.run("INSERT INTO urls (original, short) VALUES (?, ?)", [originalUrl, shortCode], function(err) {
if (err) {
return res.status(500).send('Database error');
}
res.send(`Short URL: http://localhost:${port}/${shortCode}`);
});
});
// Редирект по короткому URL
app.get('/:shortCode', (req, res) => {
const shortCode = req.params.shortCode;
db.get("SELECT original FROM urls WHERE short = ?", [shortCode], (err, row) => {
if (err || !row) {
return res.status(404).send('URL not found');
}
res.redirect(row.original);
});
});
// Запуск сервера
app.listen(port, () => {
console.log(`Server running at http://localhost:${port}`);
});
