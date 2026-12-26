const express = require('express');
const requestId = require('./middleware/requestId');
const logger = require('./middleware/logger');
const timing = require('./middleware/timing');
const postsRouter = require('./routes/posts');
const usersRouter = require('./routes/users');

const app = express();

// Track requests even when the JSON parser rejects the body.
app.use(requestId);
app.use(logger);
app.use(timing);
app.use(express.json());

app.use('/posts', postsRouter);
app.use('/users', usersRouter);

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`API listening on http://localhost:${PORT}`);
});

module.exports = app;
