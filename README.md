# Inventory service (lab 7)

Express.js 5 + PostgreSQL + Docker.

## Запуск

1. Склонуйте репозиторій.
2. Скопіюйте `.env.sample` у `.env` (`cp .env.sample .env`) і впишіть свій пароль у `POSTGRES_PASSWORD`.
3. Запустіть: `docker compose up --build`
4. Сервер: http://localhost:3000 , Swagger: http://localhost:3000/docs

Зупинка: `Ctrl+C`, потім `docker compose down` (дані й фото збережуться).
Повне видалення даних: `docker compose down --volumes`.