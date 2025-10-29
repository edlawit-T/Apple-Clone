// Import necessary modules
const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
require("dotenv").config();

// Create an instance of express
const app = express();

// Use the CORS middleware to enable Cross-Origin Resource Sharing (CORS)
app.use(cors());

// Middleware to extract info from the html body name attribute
app.use(
  express.urlencoded({
    extended: true,
  })
);

// Middleware to extract info from the frontend that are sent through json
app.use(express.json());

// Route to check if the server is running
app.get("/", (req, res) => {
  res.send("The server is running");
});

// Create a MySQL connection
const connection = mysql.createConnection({
  host: process.env.DB_HOST, 
  user: process.env.DB_USER, 
  password: process.env.DB_PASSWORD, 
  database: process.env.DB_NAME, 
  port: process.env.DB_PORT, 
});


// Connect to the MySQL database
connection.connect((err) => {
  if (err) {
    console.log(err); // Log error if connection fails
  } else {
    console.log("Database is connected"); // Log success message
  }
});

// Get all iphone products
app.get("/iphones", (req, res) => {
  connection.query(
    `SELECT * FROM Products 
     JOIN Product_Descriptions ON Products.product_id = Product_Descriptions.product_id 
     JOIN Product_Price ON Products.product_id = Product_Price.product_id`,
    (err, rows) => {
      if (err) {
        console.log("Error fetching products:", err);
        return res.status(500).send("Error fetching products");
      }
      let iphones = { products: rows };
      res.json(iphones);
    }
  );
});

// Single iPhone product
app.get("/iphones/:id", (req, res) => {
  const phoneId = req.params.id;
  const query = `
    SELECT * FROM Products
    JOIN Product_Descriptions ON Products.product_id = Product_Descriptions.product_id
    JOIN Product_Price ON Products.product_id = Product_Price.product_id
    WHERE Products.product_id = ?
  `;

  connection.query(query, [phoneId], (err, rows) => {
    if (err) {
      console.error("Database error:", err);
      res.status(500).send("Internal Server Error");
    } else if (rows.length === 0) {
      res.status(404).send("Product not found");
    } else {
      const phone = rows[0];
      res.json(phone);
    }
  });
});

// Start the server and listen on port 2025
app.listen(2025, () => {
  console.log("Server is running on http://localhost:2025"); // Log server start message
});
