const express = require("express");
const { TestConnection, default: pool } = require("./mydb.js");
const app = express();

const PORT = process.env.PORT || 3000;

app.use(express.json());

let instrument = [
  { id: 1, name: "guitar", price: 1000 },
  { id: 2, name: "piano", price: 2000 },
  { id: 3, name: "drums", price: 3000 },
];

TestConnection();

app.get("/", (req, res) => {
  res.send("instrument data");
});

app.get("/instrument/:id", async (req, res) => {
  const instrId = parseInt(req.params.id);
  try {
    const [rows] = await pool.query("SELECT * FROM instrument WHERE id = ?", [
      instrId,
    ]);
    if (rows.length === 0) {
      return res.status(404).send("Instrument not found");
    }
    res.json(rows[0]);
  } catch (error) {
    console.error("Error fetching instrument:", error.message);
    res.status(500).json({ error: "Failed to fetch instrument" });
  }
});

// POST - add new instrument
app.post("/instrument", async (req, res) => {
  const { name, price } = req.body;

  try {
    const [result] = await pool.query(
      "INSERT INTO instrument (name, price) VALUES (?, ?)",
      [name, price]
    );

    res.status(201).json({ id: result.insertId, name, price });
  } catch (error) {
    console.error("Error inserting instrument:", error.message);
    res.status(500).json({ error: "Failed to add instrument" });
  }
});

// GET all instruments
app.get("/instrument", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM instrument");
    res.json(rows);
  } catch (error) {
    console.error("Error fetching instruments:", error.message);
    res.status(500).json({ error: "Failed to fetch instruments" });
  }
});

// PUT - Update an instrument by ID
app.put("/instrument/:id", async (req, res) => {
  const instrId = parseInt(req.params.id);
  const { name, price } = req.body;

  try {
    const [result] = await pool.query(
      "UPDATE instrument SET name = ?, price = ? WHERE id = ?",
      [name, price, instrId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Instrument not found" });
    }

    const [updatedRows] = await pool.query(
      "SELECT * FROM instrument WHERE id = ?",
      [instrId]
    );
    res.json(updatedRows[0]);
  } catch (error) {
    console.error("Error updating instrument:", error.message);
    res.status(500).json({ error: "Failed to update instrument" });
  }
});

// DELETE - Remove instrument by ID
app.delete("/instrument/:id", async (req, res) => {
  const instrId = parseInt(req.params.id);

  try {
    const [result] = await pool.query("DELETE FROM instrument WHERE id = ?", [
      instrId,
    ]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Instrument not found" });
    }

    res.json({
      message: `Instrument with ID ${instrId} deleted successfully.`,
    });
  } catch (error) {
    console.error("Error deleting instrument:", error.message);
    res.status(500).json({ error: "Failed to delete instrument" });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
