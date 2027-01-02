const express = require('express');
const postRoutes = require('./routes/postRoutes');
const { resetData } = require('./data/postStore');
const controller = require('./controllers/postController');
const http = require('./utils/http');

function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json());
  app.use('/posts', postRoutes);
  app.get('/errors/internal', controller.internalError);

  app.use((req, res) => http.sendError(res, 404, 'ROUTE_NOT_FOUND', 'Route not found'));
  app.use(http.handleError);
  return app;
}

if (require.main === module) {
  createApp().listen(3000, () => console.log('Posts API listening on port 3000'));
}

module.exports = { createApp, resetData };
