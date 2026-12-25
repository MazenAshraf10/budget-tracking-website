// Serves the Axure HTML export (prototype/html) at http://localhost:5050
// Usage (from the project folder):  node prototype/serve-prototype.js
// Why: Chrome blocks some Axure features when the export is opened directly as a file (file://).
const http = require('http');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, 'html');
const port = 5050;
const types = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png',
  '.svg': 'image/svg+xml', '.json': 'application/json', '.gif': 'image/gif', '.jpg': 'image/jpeg',
  '.woff': 'font/woff', '.ttf': 'font/ttf',
};

http.createServer((req, res) => {
  const urlPath = decodeURIComponent(req.url.split('?')[0]);
  const file = path.join(root, urlPath === '/' ? 'index.html' : urlPath);
  if (!file.startsWith(root)) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end('not found'); }
    res.writeHead(200, { 'Content-Type': types[path.extname(file).toLowerCase()] || 'application/octet-stream' });
    res.end(data);
  });
}).listen(port, () => console.log(`Prototype: http://localhost:${port}/login.html`));
