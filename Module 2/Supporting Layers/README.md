# Supporting Layers

Run `npm install` and `npm start`, then visit http://localhost:3000/articles.

- `validators/article.validator.js` defines the rules for creating and updating articles.
- `utils/` provides the shared error type, async wrapper and validation middleware.
- `config/index.js` reads environment variables. See `.env.example` for the available settings.

Set variables in the shell before starting the server. The server does not load a .env file automatically.
