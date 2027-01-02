function sendData(res, data, { status = 200, meta } = {}) {
  return res.status(status).json({ data, meta });
}

function sendError(res, status, code, message) {
  return res.status(status).json({ error: { code, message } });
}

function handleError(err, req, res, next) {
  if (res.headersSent) return next(err);
  if (err.status === 413) {
    return sendError(res, 413, 'PAYLOAD_TOO_LARGE', 'Request body too large');
  }
  if (err.status === 415) {
    return sendError(res, 415, 'UNSUPPORTED_MEDIA_TYPE', 'Unsupported request encoding');
  }
  if (err.status === 400) {
    return sendError(res, 400, 'BAD_REQUEST', 'Invalid request');
  }
  console.error(err);
  return sendError(res, 500, 'INTERNAL_ERROR', 'Internal server error');
}

module.exports = { sendData, sendError, handleError };
