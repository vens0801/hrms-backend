const {initializeDB, db} = require('./db');
const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const employeesRoute = require('./routes/employees');
const teamsRoute = require('./routes/teams');
const teamAssignmentRoute = require('./routes/teamAssignment');

const app = express();
app.use(express.json());

const intializeServer = async () => {
    await initializeDB();
    app.listen(5000, () => {
        console.log('Server is running on http://localhost:5000/');
    });
    }

    intializeServer();

    // Organisation Signup API

    app.post('/organisations/signup', async (req, res) => {
        const {orgName, adminName, email, password} = req.body;
        const hashedPassword = await bcrypt.hash(password, 10);
        const checkOrgQuery = `SELECT * FROM organisations WHERE name = ?`;
        const existingOrg = await db.get(checkOrgQuery, [orgName]);
        if (existingOrg) {
            return res.status(400).json({error: 'Organisation already exists'});
        }
        else {
            const insertOrgQuery = `INSERT INTO organisations (name) VALUES (?)`;
            const result = await db.run(insertOrgQuery, [orgName]);
            const orgId = result.lastID;
            const insertUserQuery = `INSERT INTO users (organisation_id, email, password_hash, name) VALUES (?, ?, ?, ?)`;
            const dbResponse = await db.run(insertUserQuery, [orgId, email, hashedPassword, adminName]);
            return res.status(201).json({message: 'Organisation and admin user created successfully'});
            const userId = dbResponse.lastID;
        }});


    // Users registration API
    app.post('/users/register', async (req, res) => {   
        const {organisationId, name, email, password} = req.body;
        const hashedPassword = await bcrypt.hash(password, 10);
        const checkUserQuery = `SELECT * FROM users WHERE email = ?`;
        const existingUser = await db.get(checkUserQuery, [email]);
        if (existingUser) {
            return res.status(400).json({error: 'User with this email already exists'});
        }
        const insertUserQuery = `INSERT INTO users (organisation_id, email, password_hash, name) VALUES (?, ?, ?, ?)`;
        const result = await db.run(insertUserQuery, [organisationId, email, hashedPassword, name]);
        return res.status(201).json({message: 'User registered successfully'});
    });


    // Login API
    app.post('/users/login', async (req, res) => {
        const {email, password} = req.body;
        const getUserQuery = `SELECT * FROM users WHERE email = ?`;
        const user = await db.get(getUserQuery, [email]);
        if (!user) {
            return res.status(400).json({error: 'Invalid User'});
        }
        const isPasswordValid = await bcrypt.compare(password, user.password_hash);
        if (!isPasswordValid) {
            return res.status(400).json({error: 'Invalid password'});
        }
        const token = jwt.sign({userId: user.id, organisationId: user.organisation_id}, 'your_jwt_secret', {expiresIn: '1h'});
        return res.status(200).json({message: 'Login successful', token});
    });


    app.use('/employees', employeesRoute);
    app.use('/teams', teamsRoute);
    app.use('/team-assignments', teamAssignmentRoute);