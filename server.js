import express from "express";
import path from "path";
import { MongoClient } from "mongodb";
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const port = 3000;

const url = "mongodb://localhost:27017";
const client = new MongoClient(url);
let tasksCollection, nameCollection;

app.use(express.json());
app.use(express.static(path.join(__dirname, "FrontEnd")));

async function connectDB() {
  await client.connect();
  const db = client.db("todoApp");
  tasksCollection = db.collection("tasks");
  nameCollection = db.collection("names");
  console.log("MongoDB connected");
}
connectDB();

// === ROUTES ===

// Serve username page
app.get("/login", (req, res) => {
  res.sendFile(path.join(__dirname, "FrontEnd", "username.html"));
});

// Check if name is new
app.post("/newNameCheck", async (req, res) => {
  const { name } = req.body;
  const existing = await nameCollection.findOne({ name });
  res.json(!existing); // true if name is new
});

// Insert name into DB
app.post("/addName", async (req, res) => {
  const { name } = req.body;
  await nameCollection.insertOne({ name });
  res.json({ message: `${name} added` });
});

// Serve user-specific todo page
app.get("/showList/:name", (req, res) => {
  res.sendFile(path.join(__dirname, "FrontEnd", "index.html"));
});

// Add a task
app.post("/showList", async (req, res) => {
  const { task, name } = req.body;
  await tasksCollection.insertOne({ task, name });
  res.json({ message: `${task} added for ${name}` });
});

// Delete a task
app.delete("/showList", async (req, res) => {
  const { task, name } = req.body;
  await tasksCollection.deleteOne({ task, name });
  res.json({ message: `${task} deleted for ${name}` });
});

// Get all tasks for a user
app.get("/tasks/:name", async (req, res) => {
  const name = req.params.name;
  const tasks = await tasksCollection.find({ name }).toArray();
  res.json(tasks);
});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}/login`);
});
