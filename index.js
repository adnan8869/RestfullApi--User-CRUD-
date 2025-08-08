const { faker } = require("@faker-js/faker");
const mysql = require("mysql2");
const express = require("express");
const app = express();
const path = require("path");
const methodoverride = require("method-override");
const { v4: uuidv4 } = require('uuid');

app.use(methodoverride("_method")); // for using PUT,PATCH and DELETE method in forms
app.use(express.urlencoded({ extended: true }));
app.set("views engine", "ejs");
app.set("views", path.join(__dirname, "/views"));
app.use(express.static(path.join(__dirname, 'public')));

const connection = mysql.createConnection({
  host: "localhost",
  user: "root",
  database: "quora_app",
  password: "Adnan8869",
});

let getRandomUser = () => {
  return [
    faker.string.uuid(),
    faker.internet.username(), // before version 9.1.0, use userName()
    faker.internet.email(),
    faker.internet.password(),
  ];
};

// let q = "INSERT INTO user (id ,username,email, password) VALUES ?";
// let data = [];
// for (let i = 1; i <= 100; i++){
//   data.push(getRandomUser()); //100 user data from faker server
// }

// try {
//   connection.query(q, [data], (err, result) => {
//     if (err) throw err;
//     console.log(result);
//   });
// } catch (err) {
//   console.error(err);
// }
// connection.end();

app.listen(8080, () => {
  console.log("Server is running on port 8080");
});

//Home Route
app.get("/", (req, res) => {
  let q = "SELECT count(*) FROM user";
  try {
    connection.query(q, (err, result) => {
      if (err) throw err;
      let count = result[0]["count(*)"];
      res.render("home.ejs", { count });
    });
  } catch (err) {
    console.error(err);
    res.send("some error in DB");
  }
});

//Show User Route
app.get("/user", (req, res) => {
  let q = "SELECT * FROM user";
  try {
    connection.query(q, (err, result) => {
      if (err) throw err;
      res.render("showusers.ejs", { users: result });
    });
  } catch (err) {
    console.error(err);
    res.send("some error in DB");
  }
});

//Edit Route
app.get("/user/:id/edit", (req, res) => {
  // let id = req.params.id;
  let { id } = req.params;
  let q = `SELECT * FROM user WHERE id = '${id}'`;
  try {
    connection.query(q, (err, result) => {
      if (err) throw err;
      let user = result[0]; // result[0],SELECT query, returns an array of rows. Even if your query selects only one row, the result is still an array that contains that single row.
      res.render("edit.ejs", { user });
    });
  } catch (err) {
    console.error(err);
    res.send("some error in DB");
  }
});

//Update(DB) Route
app.patch("/user/:id", (req, res) => {
  let { id } = req.params;
  let formpass = req.body.password;
  let newUsername = req.body.username;
  let q = `SELECT * FROM user WHERE id = '${id}'`;
  try {
    connection.query(q, (err, result) => {
      if (err) throw err;
      let user = result[0]; // result[0],SELECT query, returns an array of rows. Even if your query selects only one row, the result is still an array that contains that single row.
      if(formpass != user.password){
        res.send("Wrong password!");
      } else {
        let q2 = `UPDATE user SET username = '${newUsername}' WHERE id = '${id}'`;
        connection.query(q2, (err, result) => {
          if (err) throw err;
          res.redirect("/user");

        }); 
      }
    });
  } catch (err) {
    console.error(err);
    res.send("some error in DB");
  }
});

//Delete Route
// Delete confirmation page
app.get("/user/:id/delete", (req, res) => {
  let { id } = req.params;
  let q = `SELECT * FROM user WHERE id = '${id}'`;
  try {
    connection.query(q, (err, result) => {
      if (err) throw err;
      let user = result[0]; // Get the user data
      res.render("delete.ejs", { user });
    });
  } catch (err) {
    console.error(err);
    res.send("some error in DB");
  }
});

// Handle password check and deletion after form submission
app.delete("/user/:id", (req, res) => {
  let { id } = req.params;
  let formpass = req.body.password; // The password entered by the user

  // Query to get the user data based on ID
  let q = `SELECT * FROM user WHERE id = '${id}'`;
  try {
    connection.query(q, (err, result) => {
      if (err) throw err;
      let user = result[0]; // Get the user from the result array

      // Check if the password entered matches the password stored in the database
      if (formpass !== user.password) {
        res.send("Wrong password! Please try again.");
      } else {
        // If password matches, delete the user
        let q2 = `DELETE FROM user WHERE id = '${id}'`;
        connection.query(q2, (err, result) => {
          if (err) throw err;
          res.redirect("/user"); // Redirect to the user list after deletion
        });
      }
    });
  } catch (err) {
    console.error(err);
    res.send("Some error in DB");
  }
});

// Create User Route
app.get("/user/new", (req, res) => {
  res.render("newuser.ejs");
});

// Store User Route
app.post("/user/new", (req, res) => {
  let { username, email, password } = req.body;
  let id = faker.string.uuid();  
  let q = `INSERT INTO user (id ,username, email, password) VALUES ('${id}' ,'${username}', '${email}', '${password}')`;
  try {
    connection.query(q, (err, result) => {
      if (err) throw err;
      res.redirect("/user");
    });
  } catch (err) {
    console.error(err);
    res.send("some error in DB");
  }
});



