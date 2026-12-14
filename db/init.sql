-- Таблиця речей. Виконується один раз, коли база створюється вперше.
CREATE TABLE inventory (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(255) NOT NULL CHECK (length(trim(name)) > 0),
    description TEXT NOT NULL DEFAULT '',
    photo_file  VARCHAR(255)
);