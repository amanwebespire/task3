const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 8000;

// Middleware to parse JSON bodies
app.use(express.json());

// Load users data
const users = require("./MOCK_DATA.json");

// Helper function to save data to file
const saveDataToFile = (data) => {
    const filePath = path.join(__dirname, 'MOCK_DATA.json');
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
};

// Routes

// GET /api/users - Get all users
app.get('/api/users', (req, res) => {
    return res.json(users);
});

// GET /api/users/:id - Get user by ID
app.get("/api/users/:id", (req, res) => {
    const id = Number(req.params.id);
    const user = users.find(user => user.id === id);
    
    if (!user) {
        return res.status(404).json({ error: 'User not found' });
    }
    
    return res.json(user);
});

// POST /api/users - Create a new user
app.post('/api/users', (req, res) => {
    const { first_name, last_name, email, gender } = req.body;
    
    // Validation
    if (!first_name || !last_name || !email || !gender) {
        return res.status(400).json({ 
            error: 'All fields (first_name, last_name, email, gender) are required' 
        });
    }
    
    // Check if email already exists
    const existingUser = users.find(user => user.email === email);
    if (existingUser) {
        return res.status(400).json({ error: 'Email already exists' });
    }
    
    // Create new user
    const newUser = {
        id: users.length > 0 ? Math.max(...users.map(user => user.id)) + 1 : 1,
        first_name,
        last_name,
        email,
        gender
    };
    
    users.push(newUser);
    saveDataToFile(users);
    
    return res.status(201).json(newUser);
});

// PATCH /api/users/:id - Update a user
app.patch('/api/users/:id', (req, res) => {
    const id = Number(req.params.id);
    const userIndex = users.findIndex(user => user.id === id);
    
    if (userIndex === -1) {
        return res.status(404).json({ error: 'User not found' });
    }
    
    const { first_name, last_name, email, gender } = req.body;
    
    // Check if email already exists for another user
    if (email && email !== users[userIndex].email) {
        const emailExists = users.some(user => user.email === email && user.id !== id);
        if (emailExists) {
            return res.status(400).json({ error: 'Email already exists' });
        }
    }
    
    // Update user fields
    if (first_name) users[userIndex].first_name = first_name;
    if (last_name) users[userIndex].last_name = last_name;
    if (email) users[userIndex].email = email;
    if (gender) users[userIndex].gender = gender;
    
    saveDataToFile(users);
    
    return res.json(users[userIndex]);
});

// PUT /api/users/:id - Replace a user (complete update)
app.put('/api/users/:id', (req, res) => {
    const id = Number(req.params.id);
    const userIndex = users.findIndex(user => user.id === id);
    
    if (userIndex === -1) {
        return res.status(404).json({ error: 'User not found' });
    }
    
    const { first_name, last_name, email, gender } = req.body;
    
    // Validation for PUT (all fields required)
    if (!first_name || !last_name || !email || !gender) {
        return res.status(400).json({ 
            error: 'All fields (first_name, last_name, email, gender) are required for PUT' 
        });
    }
    
    // Check if email already exists for another user
    const emailExists = users.some(user => user.email === email && user.id !== id);
    if (emailExists) {
        return res.status(400).json({ error: 'Email already exists' });
    }
    
    // Replace the user
    users[userIndex] = {
        id,
        first_name,
        last_name,
        email,
        gender
    };
    
    saveDataToFile(users);
    
    return res.json(users[userIndex]);
});

// DELETE /api/users/:id - Delete a user
app.delete('/api/users/:id', (req, res) => {
    const id = Number(req.params.id);
    const userIndex = users.findIndex(user => user.id === id);
    
    if (userIndex === -1) {
        return res.status(404).json({ error: 'User not found' });
    }
    
    const deletedUser = users.splice(userIndex, 1)[0];
    saveDataToFile(users);
    
    return res.json({ 
        message: 'User deleted successfully',
        user: deletedUser 
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server started at http://localhost:${PORT}`);
});