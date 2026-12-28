// Starting point of the website. Run with: node server.js
const http = require('http');
const { PORT, PASSWORD } = require('./src/config');
const handleRequest = require('./src/router');

http.createServer(handleRequest).listen(PORT, () => {
  console.log(`Site: http://localhost:${PORT}  Admin: /admin  Password: ${PASSWORD}`);
});
