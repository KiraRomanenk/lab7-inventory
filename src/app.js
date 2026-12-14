const express = require('express');
const multer = require('multer');
const fs = require('fs/promises');
const path = require('path');
const db = require('./db');

// Які типи файлів вважаємо фото (тип -> розширення)
const EXTENSIONS = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/gif': '.gif',
  'image/webp': '.webp'
};

function createApp(photosDir) {
  const app = express();
  const publicDir = path.resolve(__dirname, '..', 'public');
  const absPhotosDir = path.resolve(photosDir);

  // multer зберігає отримані файли в папку з фото під випадковою назвою
  const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, absPhotosDir),
    filename: (req, file, cb) => {
      const ext = EXTENSIONS[file.mimetype] || '';
      cb(null, Date.now() + '-' + Math.round(Math.random() * 1000000000) + ext);
    }
  });
  const upload = multer({ storage: storage, limits: { fileSize: 5 * 1024 * 1024 } });

  // Читаємо тіло запиту: JSON і дані форм (urlencoded)
  app.use(express.json());
  app.use(express.urlencoded({ extended: false }));

  // ---------- допоміжні функції ----------

  // Однакова відповідь з помилкою для всіх операцій
  function sendError(res, status, message) {
    res.status(status).json({ error: message });
  }

  // Перетворює рядок з бази на об'єкт для відповіді
  function toItem(row, req) {
    let photo = null;
    if (row.photo_file) {
      photo = req.protocol + '://' + req.get('host') + '/inventory/' + row.id + '/photo';
    }
    return { id: row.id, name: row.name, description: row.description, photo: photo };
  }

  // Перевіряє, що id це додатне ціле число. Повертає число або null
  function parseId(value) {
    if (typeof value !== 'string' || !/^\d+$/.test(value)) {
      return null;
    }
    const id = Number(value);
    if (id < 1 || id > 2147483647) {
      return null;
    }
    return id;
  }

  function checkId(req, res, next) {
    if (parseId(req.params.id) === null) {
      return sendError(res, 400, 'ID must be a positive integer');
    }
    next();
  }

  // Видаляє файл фото з диска (якщо він є)
  async function deleteFile(fileName) {
    if (!fileName) {
      return;
    }
    try {
      await fs.unlink(path.join(absPhotosDir, fileName));
    } catch (error) {
      // файлу вже немає, нічого страшного
    }
  }

  // Відповідь 405 для існуючого шляху з неправильним методом
  function notAllowed(allowed) {
    return (req, res) => {
      res.set('Allow', allowed);
      sendError(res, 405, 'Method not allowed. Allowed: ' + allowed);
    };
  }

  // ---------- Форми ----------
  app.route('/RegisterForm.html')
    .get((req, res) => res.sendFile(path.join(publicDir, 'RegisterForm.html')))
    .all(notAllowed('GET'));

  app.route('/SearchForm.html')
    .get((req, res) => res.sendFile(path.join(publicDir, 'SearchForm.html')))
    .all(notAllowed('GET'));

    // ---------- Реєстрація (форма) ----------
  app.route('/register')
    .post(upload.single('photo'), async (req, res) => {
      const body = req.body || {};
      let name = '';
      if (typeof body.inventory_name === 'string') {
        name = body.inventory_name.trim();
      }
      let description = '';
      if (typeof body.description === 'string') {
        description = body.description;
      }

      // Без назви не реєструємо (і прибираємо вже збережений файл)
      if (name === '') {
        if (req.file) {
          await deleteFile(req.file.filename);
        }
        return sendError(res, 400, 'Name is required');
      }

      // Файл має бути зображенням
      if (req.file && !EXTENSIONS[req.file.mimetype]) {
        await deleteFile(req.file.filename);
        return sendError(res, 400, 'File must be an image (jpeg, png, gif or webp)');
      }

      let photoFile = null;
      if (req.file) {
        photoFile = req.file.filename;
      }

      const row = await db.one(
        'INSERT INTO inventory (name, description, photo_file) VALUES ($1, $2, $3) RETURNING *',
        [name, description, photoFile]
      );

      res.status(201).set('Location', '/inventory/' + row.id).json(toItem(row, req));
    })
    .all(notAllowed('POST'));
  
    // ---------- Список речей ----------
  app.route('/inventory')
    .get(async (req, res) => {
      const rows = await db.any('SELECT * FROM inventory ORDER BY id');
      res.json(rows.map(row => toItem(row, req)));
    })
    .all(notAllowed('GET'));

  // ---------- Одна річ: отримати, змінити, видалити ----------
  app.route('/inventory/:id')
    .get(checkId, async (req, res) => {
      const row = await db.oneOrNone('SELECT * FROM inventory WHERE id = $1', [req.params.id]);
      if (!row) {
        return sendError(res, 404, 'Item not found');
      }
      res.json(toItem(row, req));
    })
    .all(notAllowed('GET'));
  
    // ===== КІНЕЦЬ МАРШРУТІВ =====

  // Невідомий шлях -> 404
  app.use((req, res) => {
    sendError(res, 404, 'Route not found');
  });

  // Усі помилки
  app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') {
      return sendError(res, 400, 'Invalid JSON');
    }
    if (err.name === 'MulterError') {
      return sendError(res, 400, err.message);
    }
    console.error(err);
    sendError(res, 500, 'Internal server error');
  });

  return app;
}

module.exports = createApp;