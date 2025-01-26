const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { findAdministratorByUsername, createAdministrator } = require('../models/Administrator');
const { findHealthcareWorkerByUsername, createHealthcareWorker } = require('../models/HealthcareWorker');
const { findDataAnalystByUsername, createDataAnalyst } = require('../models/DataAnalyst');

const registerUser = async (req, res) => {
    const { username, password, role } = req.body;

    try {
        let user;
        const hashedPassword = await bcrypt.hash(password, 10);

        if (role === 'Administrator') {
            user = await createAdministrator(username, hashedPassword);
        } else if (role === 'HealthcareWorker') {
            user = await createHealthcareWorker(username, hashedPassword);
        } else if (role === 'DataAnalyst') {
            user = await createDataAnalyst(username, hashedPassword);
        } else {
            return res.status(400).json({ message: 'Invalid role' });
        }

        res.status(201).json({ message: 'User registered successfully', user });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};

const loginUser = async (req, res) => {
    const { username, password, role } = req.body;

    try {
        let user;

        if (role === 'Administrator') {
            user = await findAdministratorByUsername(username);
        } else if (role === 'HealthcareWorker') {
            user = await findHealthcareWorkerByUsername(username);
        } else if (role === 'DataAnalyst') {
            user = await findDataAnalystByUsername(username);
        } else {
            return res.status(400).json({ message: 'Invalid role' });
        }

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const payload = { username: user.username, role };
        const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1h' });

        res.status(200).json({ message: 'Login successful', token });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
};

module.exports = { registerUser, loginUser };
