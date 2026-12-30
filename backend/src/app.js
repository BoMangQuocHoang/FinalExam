const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');

const env = require('./config/env');
const { connectDB } = require('./config/db');
const apiRoutes = require('./routes/api');
const webRoutes = require('./routes/web');
const { errorHandler } = require('./middleware/errorHandler');

function createApp() {
  const app = express();

  app.use(
    helmet({
      contentSecurityPolicy: false,
      crossOriginEmbedderPolicy: false,
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );
  app.use(cors({ origin: env.corsOrigin === '*' ? true : env.corsOrigin, credentials: true }));
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());

  app.set('view engine', 'pug');
  app.set('views', path.join(__dirname, 'views'));

  app.get('/manifest.webmanifest', (_req, res) => {
    res.type('application/manifest+json');
    res.sendFile(path.join(__dirname, '../public/manifest.webmanifest'));
  });

  app.get('/sw.js', (_req, res) => {
    res.type('application/javascript');
    res.set('Service-Worker-Allowed', '/');
    res.sendFile(path.join(__dirname, '../public/sw.js'));
  });

  app.use(express.static(path.join(__dirname, '../public')));

  app.get('/health', (_req, res) => res.json({ data: { status: 'ok' } }));
  app.use('/api', (_req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  }, apiRoutes);
  app.use('/', (_req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  }, webRoutes);

  app.use((req, res) => {
    if (req.originalUrl.startsWith('/api')) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Endpoint khong ton tai.' } });
    }
    return res.status(404).render('error', {
      title: '404 - Khong tim thay trang',
      status: 404,
      message: 'Trang ban truy cap khong ton tai.',
      currentUser: req.user || null,
    });
  });

  app.use(errorHandler);
  return app;
}

if (require.main === module) {
  connectDB()
    .then(() => {
      const app = createApp();
      app.listen(env.port, () => {
        console.log(`OnboardFlow server listening on http://localhost:${env.port}`);
      });
    })
    .catch((err) => {
      console.error('Failed to start server:', err);
      process.exit(1);
    });
}

module.exports = { createApp };
