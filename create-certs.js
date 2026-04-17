// Generates self-signed SSL certificates for local HTTPS / production fallback
// Usage: npm run generate-cert
// Output: cert.pem + key.pem in project root

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const certPath = path.join(__dirname, 'cert.pem');
const keyPath  = path.join(__dirname, 'key.pem');

if (fs.existsSync(certPath) && fs.existsSync(keyPath)) {
  console.log('Certificates already exist:');
  console.log(' ', certPath);
  console.log(' ', keyPath);
  console.log('Delete them first to regenerate.');
  process.exit(0);
}

// Try openssl (available on Linux/Mac and Windows with Git Bash / OpenSSL installed)
try {
  execSync(
    `openssl req -x509 -newkey rsa:4096 -keyout key.pem -out cert.pem -days 365 -nodes ` +
    `-subj "/C=IN/ST=Maharashtra/L=Mumbai/O=LifeClaim/CN=localhost"`,
    { stdio: 'inherit' }
  );
  console.log('\nCertificates generated:');
  console.log('  cert.pem —', certPath);
  console.log('  key.pem  —', keyPath);
  console.log('\nAdd USE_HTTPS=true to .env to enable HTTPS mode.');
} catch (err) {
  console.error('\nopenssl not found or failed.');
  console.error('Install OpenSSL or use the script below to generate certs manually:\n');
  console.error('  openssl req -x509 -newkey rsa:4096 -keyout key.pem -out cert.pem -days 365 -nodes -subj "/CN=localhost"');
  process.exit(1);
}
