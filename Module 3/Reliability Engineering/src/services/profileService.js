const DEFAULT_AVATAR = {
  url: 'https://cdn.aurora-profiles.dev/avatars/default.png',
  initials: '?',
  source: 'fallback',
};

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function isRetryable(error) {
  const status = error.status ?? error.statusCode;
  return error.name === 'AbortError' || status == null || status === 429 ||
    (status >= 500 && status < 600);
}

async function withTimeout(operation, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await operation(controller.signal);
  } finally {
    clearTimeout(timer);
  }
}

async function withRetry(operation, options = {}) {
  const { maxAttempts = 3, baseDelayMs = 25 } = options;
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      return await operation();
    } catch (error) {
      if (attempt + 1 >= maxAttempts || !isRetryable(error)) throw error;
      await sleep(baseDelayMs * 2 ** attempt);
    }
  }
  throw new RangeError('maxAttempts must be positive');
}

async function getProfileWithAvatar(authorId, avatarClient, options = {}) {
  const { timeoutMs = 200 } = options;
  const fetchAvatar = signal => avatarClient.getAvatar(authorId, { signal });

  try {
    const avatar = await withRetry(() => withTimeout(fetchAvatar, timeoutMs), options);
    return { authorId, avatar, degraded: false };
  } catch {
    return { authorId, avatar: DEFAULT_AVATAR, degraded: true };
  }
}

module.exports = {
  DEFAULT_AVATAR,
  sleep,
  isRetryable,
  withTimeout,
  withRetry,
  getProfileWithAvatar,
};
