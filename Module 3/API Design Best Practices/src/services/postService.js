const store = require('../data/postStore');

const DEFAULT_LIMIT = 2;
const MAX_LIMIT = 5;

function positiveInteger(value, fallback, max = Number.MAX_SAFE_INTEGER) {
  if (typeof value !== 'string' || !/^[0-9]+$/.test(value)) return fallback;
  return Math.min(Number(value) || fallback, max);
}

function listPosts(query = {}) {
  const page = positiveInteger(query.page, 1);
  const limit = positiveInteger(query.limit, DEFAULT_LIMIT, MAX_LIMIT);
  const offset = (page - 1) * limit;
  const { posts, total } = store.getPage(offset, limit);
  const totalPages = Math.ceil(total / limit);
  return {
    data: posts,
    meta: { page, limit, total, totalPages, hasNextPage: page < totalPages }
  };
}

function getPost(id) {
  return store.getPostById(id);
}

function createPost({ title, author }) {
  return store.createPost({ title, author });
}

function likePost(id) {
  return store.incrementLikes(id);
}

module.exports = { listPosts, getPost, createPost, likePost };
