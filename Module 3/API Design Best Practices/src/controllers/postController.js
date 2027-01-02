const service = require('../services/postService');
const http = require('../utils/http');

function listPosts(req, res) {
  const { data, meta } = service.listPosts(req.query);
  return http.sendData(res, data, { meta });
}

function sendPost(res, post) {
  if (!post) return http.sendError(res, 404, 'POST_NOT_FOUND', 'Post not found');
  return http.sendData(res, post);
}

function getPost(req, res) {
  return sendPost(res, service.getPost(req.params.id));
}

function createPost(req, res) {
  const { title, author } = req.body;
  if (typeof title !== 'string' || !title.trim() || typeof author !== 'string' || !author.trim()) {
    return http.sendError(res, 400, 'INVALID_POST', 'Title and author must be non-empty strings');
  }
  const post = service.createPost({ title, author });
  res.location(`/posts/${post.id}`);
  return http.sendData(res, post, { status: 201 });
}

function likePost(req, res) {
  return sendPost(res, service.likePost(req.params.id));
}

function internalError() {
  throw new Error('Simulated internal failure');
}

module.exports = { listPosts, getPost, createPost, likePost, internalError };
