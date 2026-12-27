# Assignment 2 - Songs API with Express

- Full name: Yessengeldi Yerkenaz
- Group: SE-2537
- Last digit of student ID: 7 (variant 7, Songs)

## Install and run
    npm install
    npm start      # port 3000, or PORT from the environment
    npm run dev    # restarts on changes

## Endpoints
| Method | Path | Success | Errors |
|---|---|---|---|
| GET | / | 200 | |
| GET | /api/songs?artist= | 200 | |
| GET | /api/songs/:id | 200 | 404 |
| POST | /api/songs | 201 + Location | 400 |
| PUT | /api/songs/:id | 200 | 400, 404 |
| PATCH | /api/songs/:id | 200 | 400, 404 |
| DELETE | /api/songs/:id | 204 | 404 |

Unsupported methods return 405 with an `Allow` header, unknown paths return 404.

## Architecture
Every request first gets an ID (`requestId`) and is logged when it finishes (`logger`), then `express.json()` parses the body. The router in `src/routes` matches the method and path and runs the `validate` middleware for POST, PUT and PATCH, which checks the body with the rules from the model. The controller in `src/controllers` reads `req`, calls the model, picks the status code and sends the JSON. The model in `src/models` is the only layer that reads and writes `data/songs.json`. Unknown paths reach `notFound`, and any error goes to the single `errorHandler` registered last.

## What Express replaced
1. `http.createServer` and manual `res.writeHead` / `JSON.stringify` / `res.end` - now `app.listen`, `res.status().json()`.
2. Manual `new URL(req.url)` and regex route matching with `:id` - now `express.Router()` and `req.params`.
3. Reading the body from the request stream and `JSON.parse` - now `express.json()` and `req.body`.
4. Manual `req.url` query parsing - now `req.query`.
5. The `try/catch` around every handler - async errors now reach the error handler automatically in Express 5.
6. Hand-written 405 `Allow` and `Location` headers - now `router.route().all()` and `res.location()`.

## AI usage statement
Not AI tools were used

