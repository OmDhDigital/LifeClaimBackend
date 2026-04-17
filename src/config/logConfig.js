const { createLogger, format, transports } = require('winston');
const path = require('path');

const logger = createLogger({
  level: 'info',
  format: format.combine(
    format.timestamp({
      format: () => new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
    }),
    format.json()
  ),
  transports: [
    new transports.Console(),
    new transports.File({
      filename: path.join(__dirname, '../logs/application.log'),
    }),
  ],
});

module.exports = logger;
