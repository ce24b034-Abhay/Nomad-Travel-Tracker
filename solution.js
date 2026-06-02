import express from "express";
import bodyParser from "body-parser";
import pg from "pg";

const app = express();
const port = 3000; // Restored to 3000

// Database configuration updated to match index.js
const db = new pg.Client({
  user: "postgres",
  host: "localhost",
  database: "world",
  password: "6JkyBBnDTlq",
  port: 5432,
});
db.connect();

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));

let currentUserId = 1;
let users = [];

// This function checks if the current user exists and returns their visited countries
async function checkVisisted() {
  const result = await db.query(
    "SELECT country_code FROM visited_countries JOIN users ON users.id = user_id WHERE user_id = $1;",
    [currentUserId]
  );
  let countries = [];
  result.rows.forEach((country) => {
    countries.push(country.country_code);
  });
  return countries;
}

// Enhanced function to get current user with better error handling
async function getCurrentUser() {
  try {
    const result = await db.query("SELECT * FROM users");
    users = result.rows;
    
    if (users.length === 0) {
      const defaultUser = await db.query(
        "INSERT INTO users (name, color) VALUES('Default User', 'teal') RETURNING *;"
      );
      users = [defaultUser.rows[0]];
      currentUserId = defaultUser.rows[0].id;
      return defaultUser.rows[0];
    }
    
    const currentUser = users.find(user => user.id == currentUserId);
    
    if (!currentUser) {
      currentUserId = users[0].id;
      return users[0];
    }
    
    return currentUser;
  } catch (err) {
    console.error("Error getting current user:", err);
    return { id: 1, name: "Default User", color: "teal" };
  }
}

app.get("/", async (req, res) => {
  try {
    const currentUser = await getCurrentUser();
    const countries = await checkVisisted();
    
    res.render("index.ejs", {
      countries: countries,
      total: countries.length,
      users: users,
      color: currentUser.color,
      error: null
    });
  } catch (err) {
    console.error("Error on homepage:", err);
    res.status(500).send("An error occurred. Please try again later.");
  }
});

app.post("/add", async (req, res) => {
  try {
    const input = req.body["country"];
    const currentUser = await getCurrentUser();
    
    if (!input || !input.trim()) {
      const countries = await checkVisisted();
      return res.render("index.ejs", {
        countries: countries,
        total: countries.length,
        users: users,
        color: currentUser.color,
        error: "Please enter a country name."
      });
    }

    const result = await db.query(
      "SELECT country_code FROM countries WHERE LOWER(country_name) LIKE '%' || $1 || '%';",
      [input.toLowerCase()]
    );

    if (result.rows.length === 0) {
      const countries = await checkVisisted();
      return res.render("index.ejs", {
        countries: countries,
        total: countries.length,
        users: users,
        color: currentUser.color,
        error: "Country not found. Please try again."
      });
    }

    const data = result.rows[0];
    const countryCode = data.country_code;
    
    const existingCountry = await db.query(
      "SELECT * FROM visited_countries WHERE country_code = $1 AND user_id = $2",
      [countryCode, currentUserId]
    );
    
    if (existingCountry.rows.length > 0) {
      const countries = await checkVisisted();
      return res.render("index.ejs", {
        countries: countries,
        total: countries.length,
        users: users,
        color: currentUser.color,
        error: "You've already added this country!"
      });
    }
    
    await db.query(
      "INSERT INTO visited_countries (country_code, user_id) VALUES ($1, $2)",
      [countryCode, currentUserId]
    );
    
    res.redirect("/");
  } catch (err) {
    console.error("Database error:", err);
    const currentUser = await getCurrentUser();
    const countries = await checkVisisted();
    res.render("index.ejs", {
      countries: countries,
      total: countries.length,
      users: users,
      color: currentUser.color,
      error: "An error occurred. Please try again."
    });
  }
});

app.post("/user", async (req, res) => {
  try {
    if (req.body.add === "new") {
      res.render("new.ejs");
    } else {
      currentUserId = req.body.user;
      const userExists = await db.query("SELECT * FROM users WHERE id = $1", [currentUserId]);
      
      if (userExists.rows.length === 0) {
        const allUsers = await db.query("SELECT * FROM users");
        if (allUsers.rows.length > 0) {
          currentUserId = allUsers.rows[0].id;
        }
      }
      
      res.redirect("/");
    }
  } catch (err) {
    console.error("Error switching user:", err);
    res.redirect("/");
  }
});

app.post("/new", async (req, res) => {
  try {
    const name = req.body.name;
    const color = req.body.color;
    
    if (!name || !name.trim() || !color) {
      return res.render("new.ejs", {
        error: "Name and color are required."
      });
    }

    const existingUser = await db.query(
      "SELECT * FROM users WHERE LOWER(name) = LOWER($1)",
      [name.trim()]
    );
    
    if (existingUser.rows.length > 0) {
      return res.render("new.ejs", {
        error: "This name is already taken. Please choose another name."
      });
    }
    
    const result = await db.query(
      "INSERT INTO users (name, color) VALUES($1, $2) RETURNING *;",
      [name.trim(), color]
    );

    const id = result.rows[0].id;
    currentUserId = id;

    res.redirect("/");
  } catch (err) {
    console.error("Error creating user:", err);
    res.render("new.ejs", {
      error: "An error occurred while creating your profile. Please try again."
    });
  }
});

async function initializeDatabase() {
  try {
    const userResult = await db.query("SELECT * FROM users LIMIT 1");
    if (userResult.rows.length === 0) {
      await db.query(
        "INSERT INTO users (name, color) VALUES ('Default User', 'teal') RETURNING *;"
      );
      console.log("Created default user");
    }
    console.log("Database initialized successfully");
  } catch (err) {
    console.error("Database initialization error:", err);
    console.log("Tables might need to be created. Please ensure database schema is set up correctly.");
  }
}

initializeDatabase()
  .then(() => {
    app.listen(port, () => {
      console.log(`Server running on http://localhost:${port}`);
    });
  })
  .catch(err => {
    console.error("Failed to initialize app:", err);
  });