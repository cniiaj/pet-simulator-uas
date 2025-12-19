const express = require("express");
const { Sequelize, DataTypes } = require("sequelize");
const cors = require("cors");
const path = require("path");

const app = express();


app.use(cors());
app.use(express.json());


app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));


app.use(express.static(path.join(__dirname, "public")));


const sequelize = new Sequelize({
  dialect: "sqlite",
  storage: path.join(__dirname, "pet_database.sqlite"),
  logging: false,
});

const PetModel = sequelize.define("Pet", {
  name: { type: DataTypes.STRING, primaryKey: true },
  type: DataTypes.STRING,
  happiness: { type: DataTypes.INTEGER, defaultValue: 50 },
  hunger: { type: DataTypes.INTEGER, defaultValue: 50 },
  energy: { type: DataTypes.INTEGER, defaultValue: 50 },
  bladder: { type: DataTypes.INTEGER, defaultValue: 0 },
  power: { type: DataTypes.INTEGER, defaultValue: 0 },
});


app.get("/", (req, res) => {
  
  res.render("index", { owner: "Anastasya" }); 
});

app.get("/api/pets", async (req, res) => {
  const pets = await PetModel.findAll();
  res.json(pets);
});

app.post("/api/pets", async (req, res) => {
  try {
    const pet = await PetModel.create(req.body);
    res.json(pet);
  } catch (err) {
    res.status(400).json({ error: "Gagal membuat pet" });
  }
});

app.get('/', (req, res) => {
    res.render('index'); 
});

sequelize.sync().then(() => {
  const PORT = 3000;
  app.listen(PORT, () => {
    console.log("=======================================");
    console.log(`✅ SERVER AKTIF DI PORT ${PORT}`);
    console.log(`🔗 Link: http://localhost:${PORT}`);
    console.log("=======================================");
  });
});