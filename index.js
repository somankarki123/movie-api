const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// connect database
const db = new sqlite3.Database('./database.db');

// create table
db.run(`
CREATE TABLE IF NOT EXISTS movies (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT,
    genre TEXT,
    rating REAL,
    year INTEGER
)
`);

// insert sample data (only once)
db.get("SELECT COUNT(*) as count FROM movies", (err, row) => {
    if (err) {
        console.log(err);
        return;
    }

    if (row && row.count === 0) {
        const stmt = db.prepare("INSERT INTO movies (title, genre, rating, year) VALUES (?, ?, ?, ?)");

        const movies = [
            ["Inception", "Sci-Fi", 8.8, 2010],
            ["Titanic", "Romance", 7.8, 1997],
            ["Avengers", "Action", 8.0, 2012],
            ["Interstellar", "Sci-Fi", 8.6, 2014],
            ["Joker", "Drama", 8.4, 2019],
            ["Batman", "Action", 8.2, 2008],
            ["Frozen", "Animation", 7.5, 2013],
            ["Gladiator", "Action", 8.5, 2000],
            ["Matrix", "Sci-Fi", 8.7, 1999],
            ["Shrek", "Comedy", 7.9, 2001],
            ["Cars", "Animation", 7.1, 2006],
            ["Up", "Animation", 8.2, 2009],
            ["Thor", "Action", 7.0, 2011],
            ["Iron Man", "Action", 7.9, 2008],
            ["Deadpool", "Comedy", 8.0, 2016],
            ["Doctor Strange", "Sci-Fi", 7.5, 2016],
            ["Avatar", "Sci-Fi", 7.9, 2009],
            ["Spiderman", "Action", 7.8, 2002],
            ["Hulk", "Action", 6.7, 2003],
            ["Minions", "Comedy", 6.4, 2015]
        ];

        movies.forEach(movie => stmt.run(movie));
        stmt.finalize();

        console.log("Sample data inserted");
    }
});
         
/**
 * @api {get} /movies Get all movies
 * @apiName GetMovies
 * @apiGroup Movies
 * @apiDescription Returns a list of all movies from the database.
 *
 * @apiSuccess {Number} id Movie ID
 * @apiSuccess {String} title Movie title
 * @apiSuccess {String} genre Movie genre
 * @apiSuccess {Number} rating Movie rating
 * @apiSuccess {Number} year Release year
 */
// GET all movies
app.get('/movies', (req, res) => {
    db.all("SELECT * FROM movies", [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

/**
 * @api {get} /movies/:id Get movie by ID
 * @apiName GetMovieById
 * @apiGroup Movies
 * @apiDescription Returns a single movie by its ID.
 *
 * @apiParam {Number} id Movie unique ID.
 *
 * @apiSuccess {Number} id Movie ID
 * @apiSuccess {String} title Movie title
 * @apiSuccess {String} genre Movie genre
 * @apiSuccess {Number} rating Movie rating
 * @apiSuccess {Number} year Release year
 *
 * @apiError MovieNotFound The id of the movie was not found.
 */
// GET movie by ID
app.get('/movies/:id', (req, res) => {
    db.get("SELECT * FROM movies WHERE id = ?", [req.params.id], (err, row) => {
        if (!row) return res.status(404).json({ error: "Movie not found" });
        res.json(row);
    });
});

/**
 * @api {post} /movies Add a new movie
 * @apiName AddMovie
 * @apiGroup Movies
 * @apiDescription Adds a new movie to the database.
 *
 * @apiBody {String} title Movie title
 * @apiBody {String} genre Movie genre
 * @apiBody {Number} rating Movie rating
 * @apiBody {Number} year Release year
 *
 * @apiSuccess {Number} id Newly created movie ID
 *
 * @apiError MissingFields Required fields are missing.
 */
// POST new movie
app.post('/movies', (req, res) => {
    const { title, genre, rating, year } = req.body;

    if (!title || !genre) {
        return res.status(400).json({ error: "Missing required fields" });
    }

    db.run(
        "INSERT INTO movies (title, genre, rating, year) VALUES (?, ?, ?, ?)",
        [title, genre, rating, year],
        function (err) {
            if (err) return res.status(500).json({ error: err.message });
            res.status(201).json({ id: this.lastID });
        }
    );
});

/**
 * @api {put} /movies/:id Update a movie
 * @apiName UpdateMovie
 * @apiGroup Movies
 * @apiDescription Updates an existing movie by ID.
 *
 * @apiParam {Number} id Movie unique ID.
 * @apiBody {String} title Movie title
 * @apiBody {String} genre Movie genre
 * @apiBody {Number} rating Movie rating
 * @apiBody {Number} year Release year
 *
 * @apiSuccess {String} message Success message
 *
 * @apiError MovieNotFound The id of the movie was not found.
 */
// PUT update movie
app.put('/movies/:id', (req, res) => {
    const { title, genre, rating, year } = req.body;

    db.run(
        "UPDATE movies SET title=?, genre=?, rating=?, year=? WHERE id=?",
        [title, genre, rating, year, req.params.id],
        function (err) {
            if (this.changes === 0) {
                return res.status(404).json({ error: "Movie not found" });
            }
            res.json({ message: "Movie updated" });
        }
    );
});

/**
 * @api {delete} /movies/:id Delete a movie
 * @apiName DeleteMovie
 * @apiGroup Movies
 * @apiDescription Deletes a movie by ID.
 *
 * @apiParam {Number} id Movie unique ID.
 *
 * @apiSuccess {String} message Success message
 *
 * @apiError MovieNotFound The id of the movie was not found.
 */
// DELETE movie
app.delete('/movies/:id', (req, res) => {
    db.run("DELETE FROM movies WHERE id = ?", req.params.id, function (err) {
        if (this.changes === 0) {
            return res.status(404).json({ error: "Movie not found" });
        }
        res.json({ message: "Movie deleted" });
    });
});

// start server
app.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
});
