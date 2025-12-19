const path = require('path');
const express = require('express');
const compression = require('compression');
const cookieParser = require('cookie-parser');
const session = require('express-session');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const createError = require('http-errors');

if (process.env.NODE_ENV !== 'production') {
  // eslint-disable-next-line global-require
  require('dotenv').config();
}

const { LOCAL_UPLOAD_DIR } = require('./utils/storage');

const app = express();
const PORT = process.env.PORT || 4000;
const mongoUri = process.env.MONGODB_URI || process.env.MONGODB_CONNECTION || 'mongodb://localhost:27018/tabme';

const corsOrigins = (process.env.CORS_ORIGIN || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

const isProd = process.env.NODE_ENV === 'production';

mongoose.set('strictQuery', true);

let mongoConnectionPromise;

function ensureDbConnection() {
  if (mongoose.connection.readyState === 1) {
    return Promise.resolve();
  }

  if (!mongoConnectionPromise) {
    mongoConnectionPromise = mongoose
      .connect(mongoUri, {
        serverSelectionTimeoutMS: 5000
      })
      .then(() => {
        console.log(`[api] Connected to Mongo at ${mongoUri}`);
      })
      .catch((err) => {
        mongoConnectionPromise = undefined;
        throw err;
      });
  }

  return mongoConnectionPromise;
}

mongoose.connection.on('error', (err) => {
  console.error('[api] Mongo error', err);
});

app.use((req, res, next) => {
  ensureDbConnection()
    .then(() => next())
    .catch((err) => {
      console.error('[api] Mongo connection failed', err);
      next(createError(503, 'Database unavailable'));
    });
});

app.use(compression());
app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false
  })
);
app.use(morgan(isProd ? 'combined' : 'dev'));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use(cookieParser());
app.disable('x-powered-by');

if (isProd) {
  app.set('trust proxy', 1);
}

app.use(
  session({
    secret: process.env.TABME_SESSION_SECRET || 'tabme secret',
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: isProd,
      maxAge: Number(process.env.SESSION_MAX_AGE_MS || 1000 * 60 * 60 * 24)
    }
  })
);
app.use(
  cors({
    origin: corsOrigins.length ? corsOrigins : true,
    credentials: true
  })
);
app.use('/static/uploads', express.static(path.resolve(LOCAL_UPLOAD_DIR)));

require('./models/user');
require('./models/dishes');
require('./models/menu');
require('./models/gastro');
require('./models/qr');
require('./models/order');
require('./models/payment');
require('./models/vcode');

const DataService = require('./routes/data-service/data-service');
const UserService = require('./routes/user-service/user-service');
const PaymentService = require('./routes/payment-service/payment-service');

app.use('/api/v1/ds', DataService);
app.use('/api/v1/us', UserService);
app.use('/api/v1/ps', PaymentService);

app.get('/', (req, res) => {
  res.status(200).send('Tabme APIv1 is Up');
});

app.get('/api/v1/status', (req, res) => {
  res.status(200).json({
    status: true,
    server_time: Date.now(),
    port: PORT,
    mongoConnected: mongoose.connection.readyState === 1
  });
});

app.use((req, res, next) => {
  next(createError(404, 'Route not found'));
});

app.use((err, req, res, next) => {
  const status = err.status || 500;
  const payload = { message: err.message || 'Server error' };
  if (!isProd && err.stack) {
    payload.stack = err.stack;
  }
  res.status(status).json(payload);
});

module.exports = app;