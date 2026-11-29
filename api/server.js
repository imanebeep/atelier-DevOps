const client = require('prom-client');
const express = require('express');
const winston = require('winston');
const morgan = require('morgan');

const app = express();
const PORT = 3000;
// Configure Prometheus metrics
const register = new client.Registry();
client.collectDefaultMetrics({ register });
const requestsTotal = new client.Counter({
    name: 'app_requests_total',
    help: 'Total number of requests',
    registers: [register]
});

const errorsTotal = new client.Counter({
    name: 'app_errors_total',
    help: 'Total number of errors',
    registers: [register]
});

// Configure Winston logger
const logger = winston.createLogger({
    level: 'info',
    format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.json()
    ),
    transports: [
        new winston.transports.Console(),
        new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
        new winston.transports.File({ filename: 'logs/combined.log' })
    ]
});

// Configure Morgan
app.use((req, res, next) => {
    requestsTotal.inc();
    next();
});
app.use(morgan('combined', {
    stream: {
        write: (message) => logger.info(message.trim())
    }
}));

app.get('/', (req, res) => {
    logger.info('Home page accessed');
    res.send('API is running');
});

app.get('/error', (req, res) => {
    errorsTotal.inc();
    logger.error('Test error route accessed');
    res.status(500).send('Test error logged');
});

// Prometheus metrics endpoint
app.get('/metrics', async (req, res) => {
    res.set('Content-Type', register.contentType);
    res.end(await register.metrics());
});
app.listen(PORT, () => {
    logger.info(`Server running on port ${PORT}`);
});