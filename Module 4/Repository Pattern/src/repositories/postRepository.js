// A Prisma implementation would replace the Map and counter with queries and
// database-generated IDs. Keep these five operations, record shapes, insertion
// order and null/false results for missing rows. Callers would need to await
// Prisma's asynchronous results, but business rules and HTTP responses stay the same.
const posts = new Map([
  [1, { id: 1, title: 'First post', body: 'Repository boundaries protect change.', authorId: 7 }],
  [2, { id: 2, title: 'Second post', body: 'Services should speak in domain language.', authorId: 8 }],
]);

let nextId = 3;

function findAll() {
  return Array.from(posts.values(), post => ({ ...post }));
}

function findById(id) {
  const post = posts.get(Number(id));
  return post ? { ...post } : null;
}

function create({ id: ignoredId, ...fields }) {
  const post = { id: nextId++, ...fields };
  posts.set(post.id, post);
  return { ...post };
}

function update(id, patch) {
  const current = posts.get(Number(id));
  if (!current) return null;
  const post = { ...current, ...patch, id: current.id };
  posts.set(post.id, post);
  return { ...post };
}

function remove(id) {
  return posts.delete(Number(id));
}

module.exports = { findAll, findById, create, update, remove };
