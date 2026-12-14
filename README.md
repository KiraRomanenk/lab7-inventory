# Inventory service (lab 7)

Express.js 5 + PostgreSQL + Docker.

## Запуск

1. Склонуйте репозиторій.
2. Скопіюйте `.env.sample` у `.env` (`cp .env.sample .env`) і впишіть свій пароль у `POSTGRES_PASSWORD`.
3. Запустіть: `docker compose up --build`
4. Сервер: http://localhost:3000 , Swagger: http://localhost:3000/docs

Зупинка: `Ctrl+C`, потім `docker compose down` (дані й фото збережуться).
Повне видалення даних: `docker compose down --volumes`.


## API

Формат помилки для всіх операцій: `{"error": "текст помилки"}`.
Об'єкт Item: `{"id": 1, "name": "Laptop", "description": "...", "photo": "http://host/inventory/1/photo" або null}`.
`id` і `photo` формує лише сервер, змінити їх ззовні не можна.

| Дія | Метод і шлях | Content-Type запиту | Дані запиту | Успіх | Помилки |
|---|---|---|---|---|---|
| Форма реєстрації | GET /RegisterForm.html | немає | немає | 200 text/html | 405 |
| Форма пошуку | GET /SearchForm.html | немає | немає | 200 text/html | 405 |
| Реєстрація речі | POST /register | multipart/form-data | `inventory_name` (текст, обов'язково), `description` (текст), `photo` (файл) | 201 application/json, заголовок Location: /inventory/{id} | 400 (немає назви, файл не зображення, файл завеликий), 405 |
| Список речей | GET /inventory | немає | немає | 200 application/json (масив Item) | 405 |
| Одна річ | GET /inventory/{id} | немає | `id` у шляху (ціле число) | 200 application/json (Item) | 400 (id не число), 404, 405 |
| Зміна назви/опису | PATCH /inventory/{id} | application/json (також x-www-form-urlencoded) | `name`, `description` (потрібно хоча б одне) | 200 application/json (Item) | 400 (порожнє тіло, порожня назва), 404, 405 |
| Фото речі | GET /inventory/{id}/photo | немає | `id` у шляху | 200 image/jpeg, image/png, image/gif або image/webp | 400, 404 (немає речі або немає фото), 405 |
| Заміна фото | PUT /inventory/{id}/photo | multipart/form-data | `photo` (файл, обов'язково) | 204 без тіла | 400 (немає файлу, не зображення), 404, 405 |
| Видалення речі | DELETE /inventory/{id} | немає | `id` у шляху | 204 без тіла | 400, 404, 405 |
| Пошук за id | GET /search?id=1&includePhoto=on | немає (дані в рядку запиту) | `id` (обов'язково), `includePhoto` (`on`, якщо прапорець увімкнено; якщо вимкнено, параметра немає) | 200 application/json (Item; поле `photo` лише з прапорцем) | 400, 404, 405 |
| Документація | GET /docs | немає | немає | 200 text/html | |

Будь-який невідомий шлях повертає 404. Для існуючого шляху з неправильним методом повертається 405 із заголовком `Allow`.