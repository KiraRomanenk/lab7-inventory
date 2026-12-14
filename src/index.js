const { program } = require('commander');
const fs = require('fs');
const createApp = require('./app');
const db = require('./db');

// Три обов'язкові параметри
program
  .requiredOption('-H, --host <address>', 'адреса сервера')
  .requiredOption('-p, --port <number>', 'порт сервера')
  .requiredOption('-d, --photos <path>', 'директорія для фото');

program.parse();
const options = program.opts();

// Перевіряємо порт
const port = Number(options.port);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  program.error('error: port must be a number from 1 to 65535');
}

// Якщо директорії для фото немає, створюємо її
fs.mkdirSync(options.photos, { recursive: true });

const app = createApp(options.photos);

app.listen(port, options.host, () => {
  console.log(`Server started at http://${options.host}:${port}`);
  console.log(`Photos are stored in ${options.photos}`);

  // Перевіряємо, що база відповідає
  db.connect()
    .then(connection => {
      console.log('Connected to the database');
      connection.done();
    })
    .catch(error => {
      console.log('Cannot connect to the database: ' + error.message);
    });
});