const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');
const app = require('./app');

const PORT = process.env.PORT || 3001;
const HOST = process.env.HOST || '0.0.0.0';
const USE_HTTPS = process.env.USE_HTTPS === 'true';

function startServer() {
  let server;

  if (USE_HTTPS || process.env.NODE_ENV === 'production') {
    const certPath = path.join(__dirname, '..', 'cert.pem');
    const keyPath = path.join(__dirname, '..', 'key.pem');

    if (fs.existsSync(certPath) && fs.existsSync(keyPath)) {
      const options = {
        cert: fs.readFileSync(certPath),
        key: fs.readFileSync(keyPath),
      };
      server = https.createServer(options, app);
      console.log('Starting HTTPS server...');
    } else {
      console.warn('SSL certificates not found, falling back to HTTP');
      server = http.createServer(app);
    }
  } else {
    server = http.createServer(app);
    console.log('Starting HTTP server...');
  }

  server.listen(PORT, HOST, () => {
    console.log(`Server running at http${USE_HTTPS ? 's' : ''}://${HOST}:${PORT}`);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`Port ${PORT} is already in use`);
      process.exit(1);
    }
    throw err;
  });

  return server;
}

startServer();
