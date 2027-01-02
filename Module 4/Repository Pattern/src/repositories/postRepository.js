const posts = [
  { id: 1, title: 'First post', body: 'Repository boundaries protect change.', authorId: 7 },
  { id: 2, title: 'Second post', body: 'Services should speak in domain language.', authorId: 8 },
];

let nextId = 3;

function findAll() {
  return posts.map(post => ({ ...post }));
}

function findById(id) {
  const post = posts.find(post => post.id === Number(id));
  return post ? { ...post } : null;
}

function create({ id: ignoredId, ...fields }) {
  const post = { id: nextId++, ...fields };
  posts.push(post);
  return { ...post };
}

function update(id, patch) {
  const index = posts.findIndex(post => post.id === Number(id));
  if (index === -1) return null;
  const post = { ...posts[index], ...patch, id: posts[index].id };
  posts[index] = post;
  return { ...post };
}

function remove(id) {
  const index = posts.findIndex(post => post.id === Number(id));
  if (index === -1) return false;
  posts.splice(index, 1);
  return true;
}

module.exports = { findAll, findById, create, update, remove };
