# Posts API

Run `npm install` and `npm start` to serve the API at `http://localhost:3000`.
Run `npm test` with Node.js 20 or later to exercise the HTTP contract.
The in-memory store starts with five posts and resets on restart.

## Routes

| Method | Path | Result |
| --- | --- | --- |
| GET | `/posts` | 200 with a page of posts and pagination metadata |
| GET | `/posts/:id` | 200 with one post |
| POST | `/posts` | 201 with the new post and its URL in the Location header |
| POST | `/posts/:id/likes` | 200 with the updated post after one additional like |
| GET | `/errors/internal` | 500 to demonstrate the public error format |

Send a JSON object with non-empty string fields `title` and `author` when creating a post.
For example, send `{"title":"Caching basics","author":"maya"}`.
Likes require no request body. Every successful response puts the result in `data`.

## Pagination

Use `page` (default 1) and `limit` (default 2, maximum 5). Missing or invalid values
fall back to their defaults. The server caps oversized limits before selecting rows.
For example, `GET /posts?page=3&limit=2` on the initial store returns

```json
{
  "data": [
    { "id": 5, "title": "Cursor pagination", "author": "maya", "likes": 5, "createdAt": 5 }
  ],
  "meta": { "page": 3, "limit": 2, "total": 5, "totalPages": 3, "hasNextPage": false }
}
```

While `hasNextPage` is true, increment `page` and keep the returned `limit`.
Pages past the end return an empty array.

## Errors

Use `error.code` for program logic and `error.message` for display.
Reading or liking a missing post returns HTTP 404 with the same body.

```json
{ "error": { "code": "POST_NOT_FOUND", "message": "Post not found" } }
```

Unknown routes return 404 with `ROUTE_NOT_FOUND`. Invalid JSON and invalid post fields
return 400 with `BAD_REQUEST` and `INVALID_POST` respectively. Unexpected failures
return 500 with `INTERNAL_ERROR`. Diagnostic details stay in the server log.
