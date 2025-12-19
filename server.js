const express = require('express');
const { Sequelize, DataTypes } = require('sequelize');
const cors = require('cors');
const path = require('path');

const app = express(); // Harus didefinisikan sebelum app.use

// Gunakan salah satu saja, ini yang paling lengkap
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE']
}));

app.use(express.json());

const folderSekarang = process.cwd();
app.use(express.static(folderSekarang)); 

app.get('/', (req, res) => {
  res.sendFile(path.join(folderSekarang, 'index.html'));
});

// Database Setup
const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: path.join(folderSekarang, 'pet_database.sqlite'),
  logging: false 
});

const PetModel = sequelize.define('Pet', {
  name: { type: DataTypes.STRING, primaryKey: true },
  type: DataTypes.STRING,
  happiness: { type: DataTypes.INTEGER, defaultValue: 50 },
  hunger: { type: DataTypes.INTEGER, defaultValue: 50 },
  energy: { type: DataTypes.INTEGER, defaultValue: 50 },
  bladder: { type: DataTypes.INTEGER, defaultValue: 0 },
  power: { type: DataTypes.INTEGER, defaultValue: 0 }
});

// --- API ROUTES ---

app.get('/api/pets', async (req, res) => {
  const pets = await PetModel.findAll();
  res.json(pets);
});

app.post('/api/pets', async (req, res) => {
  try {
    const newPet = await PetModel.create(req.body);
    res.json(newPet);
  } catch (err) { res.status(400).json({ error: "Gagal membuat pet" }); }
});

app.put('/api/pets/:name', async (req, res) => {
  try {
    await PetModel.update(req.body, { where: { name: req.params.name } });
    res.json({ success: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.delete('/api/pets/:name', async (req, res) => {
  try {
    // SUDAH DIPERBAIKI: Menggunakan PetModel
    const hasil = await PetModel.destroy({
      where: { name: req.params.name } 
    });

    if (hasil === 0) {
      return res.status(404).json({ message: "Pet tidak ditemukan" });
    }
    res.json({ message: "Berhasil dihapus!" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Jalankan Server
sequelize.sync().then(() => {
  app.listen(3000, () => {
    console.log("✅ SERVER AKTIF!");
    console.log("🔗 Buka: http://localhost:3000");
  });
});