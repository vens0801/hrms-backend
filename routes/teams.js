const express = require('express');
const {db} = require('../db');
const authenticate = require('../middleware/authenticate');
const logAction = require('../log');

const router = express.Router();

// Get all Teams

router.get('/', authenticate, async (req, res) => {
    const orgId = req.user.organisation_id;
    const getTeamsQuery = `SELECT * FROM teams WHERE organisation_id = ?`;
    const teams = await db.all(getTeamsQuery, [orgId]);
    await logAction(orgId, req.user.id, 'Fetched all teams');
    res.json(teams);
});

// Get team by ID

router.get('/:id', authenticate, async (req, res) => {
    const orgId = req.user.organisation_id;
    const teamId = req.params.id;
    const getTeamQuery = `SELECT * FROM teams WHERE id = ? AND organisation_id = ?`;
    const team = await db.get(getTeamQuery, [teamId, orgId]);
    if (team) {
        await logAction(orgId, req.user.id, `Fetched team with ID: ${teamId}`);
        res.json(team);
    } else {
        res.status(404).json({error: 'Team not found'});
    }
});

// Create a new Team

router.post('/', authenticate, async (req, res) => {
    const {organisation_id, name, description} = req.body;
    const createTeamQuery = `INSERT INTO teams (organisation_id, name, description) VALUES (?, ?, ?)`;
    const result = await db.run(createTeamQuery, [organisation_id, name, description]);
    await logAction(organisation_id, req.user.id, `Created new team with ID: ${result.lastID}`);
    res.status(201).json({id: result.lastID});
});

// Update an existing Team

router.put('/:id', authenticate, async (req, res) => {
    const teamId = req.params.id;
    const {name, description} = req.body;  
    const updateTeamQuery = `UPDATE teams SET name = ?, description = ? WHERE id = ? AND organisation_id = ?`;
    const orgId = req.user.organisation_id;
    const result = await db.run(updateTeamQuery, [name, description, teamId, orgId]);
    if (result.changes > 0) {
        await logAction(orgId, req.user.id, `Updated team with ID: ${teamId}`);
        res.json({message: 'Team updated successfully'});
    }
    else {
        res.status(404).json({error: 'Team not found or no changes made'});
    }
});

// Delete a Team

router.delete('/:id', authenticate, async (req, res) => {
    const teamId = req.params.id;
    const orgId = req.user.organisation_id;
    const deleteTeamQuery = `DELETE FROM teams WHERE id = ? AND organisation_id = ?`;
    const result = await db.run(deleteTeamQuery, [teamId, orgId]);
    if (result.changes > 0) {
        await logAction(orgId, req.user.id, `Deleted team with ID: ${teamId}`);
        res.json({message: 'Team deleted successfully'});
    } else {
        res.status(404).json({error: 'Team not found'});
    }
});

module.exports = router;