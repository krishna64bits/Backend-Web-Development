module.exports = function logger(req, res, next) {
  const path = req.path;
  const prefix = req.id ? `[${req.id.slice(0, 8)}] ` : '';

  res.on('finish', () => {
    console.log(`${prefix}${req.method} ${path} ${res.statusCode}`);
  });
  next();
};
