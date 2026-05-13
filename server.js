const express = require('express');
const cors = require('cors');
const path = require('path');
const sqlite3 = require('sqlite3');
const { open } = require('sqlite');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
// Servir los archivos estáticos de la carpeta actual
app.use(express.static(path.join(__dirname)));

// Variable para la base de datos
let db;

// Inicializar la base de datos
async function initDB() {
    db = await open({
        filename: path.join(__dirname, 'contacts.db'),
        driver: sqlite3.Database
    });

    // Crear la tabla si no existe
    await db.exec(`
        CREATE TABLE IF NOT EXISTS contacts (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            lastname TEXT NOT NULL,
            gender TEXT NOT NULL,
            phone TEXT NOT NULL,
            city TEXT NOT NULL,
            address TEXT NOT NULL
        )
    `);
    console.log("Base de datos SQLite inicializada");
}

initDB().catch(err => {
    console.error("Error inicializando la base de datos", err);
});

// GET /api/contacts - Obtener todos los contactos
app.get('/api/contacts', async (req, res) => {
    try {
        const contacts = await db.all('SELECT * FROM contacts');
        res.json(contacts);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST /api/contacts - Crear un nuevo contacto
app.post('/api/contacts', async (req, res) => {
    const { id, name, lastname, gender, phone, city, address } = req.body;
    
    if (!id || !name || !lastname || !gender || !phone || !city || !address) {
        return res.status(400).json({ error: 'Todos los campos son requeridos' });
    }

    try {
        await db.run(
            'INSERT INTO contacts (id, name, lastname, gender, phone, city, address) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [id, name, lastname, gender, phone, city, address]
        );
        res.status(201).json({ id, name, lastname, gender, phone, city, address });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// PUT /api/contacts/:id - Actualizar un contacto
app.put('/api/contacts/:id', async (req, res) => {
    const id = req.params.id;
    const { name, lastname, gender, phone, city, address } = req.body;

    if (!name || !lastname || !gender || !phone || !city || !address) {
        return res.status(400).json({ error: 'Todos los campos son requeridos' });
    }

    try {
        const result = await db.run(
            'UPDATE contacts SET name = ?, lastname = ?, gender = ?, phone = ?, city = ?, address = ? WHERE id = ?',
            [name, lastname, gender, phone, city, address, id]
        );
        
        if (result.changes === 0) {
            return res.status(404).json({ error: 'Contacto no encontrado' });
        }
        res.json({ id, name, lastname, gender, phone, city, address });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// DELETE /api/contacts/:id - Eliminar un contacto
app.delete('/api/contacts/:id', async (req, res) => {
    const id = req.params.id;

    try {
        const result = await db.run('DELETE FROM contacts WHERE id = ?', [id]);
        if (result.changes === 0) {
            return res.status(404).json({ error: 'Contacto no encontrado' });
        }
        res.status(204).send();
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.listen(PORT, () => {
    console.log(`Servidor ejecutándose en http://localhost:${PORT}`);
});
