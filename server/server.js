const express = require('express');
const pool = require('./db/db');
const port = 5000

const app = express()
app.use(express.json())

//routes
app.get('/', (req, res) => {
    res.sendStatus(200)
})

// Testing that database connects to backend successfully.
app.post('/', async (req, res) => {
    const {username, password} = req.body
    try {
        const result = await pool.query('INSERT INTO ADMINISTRATOR (username, password) VALUES ($1, $2)', [username, password])
        res.status(201).json(result)
    } catch (error) {
        console.error(error)
        res.status(500).json({error})
    }
})

app.listen(port, () => console.log(`Server has started on port:${port}`))