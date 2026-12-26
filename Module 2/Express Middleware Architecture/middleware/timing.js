module.exports = function timing(req, res, next) {
  const start = Date.now();
  const path = req.path;
  const prefix = req.id ? `[${req.id.slice(0, 8)}] ` : '';

  res.on('finish', () => {
    console.log(`${prefix}${req.method} ${path} took ${Date.now() - start}ms`);
  });
  next();
};
