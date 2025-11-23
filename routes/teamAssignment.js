const {db} = require('../db');
const express = require('express');
const authenticate = require('../middleware/authenticate');
const logAction = require('../log');

const router = express.Router();

// Get all assignments

router.get('/', authenticate, async (req, res) => {
    const orgId = req.user.organisation_id;
    const getAssignmentsQuery = `SELECT * FROM employee_teams WHERE organisation_id = ?`;
    const assignments = await db.all(getAssignmentsQuery, [orgId]);
    await logAction(orgId, req.user.id, 'Fetched all team assignments');
    res.json(assignments);
});

// Assign employee to team

router.post('/', authenticate, async (req, res) => {
    const {employee_id, team_id} = req.body;
    const assignQuery = `INSERT INTO employee_teams (employee_id, team_id) VALUES (?, ?)`;
    try {
        const result = await db.run(assignQuery, [employee_id, team_id]);
        await logAction(req.user.organisation_id, req.user.id, `Assigned employee ID: ${employee_id} to team ID: ${team_id}`);
        res.status(201).json({id: result.lastID});
    } catch (err) {
        if (err.message.includes('UNIQUE constraint failed')) {
            res.status(400).json({error: 'Employee is already assigned to this team'});
        } else {
            res.status(500).json({error: 'Internal server error'});
        }
    }
});

// GET specific assignment by ID

router.get('/:id', authenticate, async (req, res) => {
    const orgId = req.user.organisation_id;
    const assignmentId = req.params.id;
    const getAssignmentQuery = `SELECT * FROM employee_teams WHERE id = ? AND organisation_id = ?`;
    const assignment = await db.get(getAssignmentQuery, [assignmentId, orgId]);
    if (assignment) {
        await logAction(orgId, req.user.id, `Fetched team assignment with ID: ${assignmentId}`);
        res.json(assignment);
    } else {
        res.status(404).json({error: 'Team assignment not found'});
    }
});

// Delete an assignment

router.delete('/:id', authenticate, async (req, res) => {
    const assignmentId = req.params.id;
    const orgId = req.user.organisation_id;
    const deleteAssignmentQuery = `DELETE FROM employee_teams WHERE id = ? AND organisation_id = ?`;
    const result = await db.run(deleteAssignmentQuery, [assignmentId, orgId]);
    if (result.changes > 0) {
        await logAction(orgId, req.user.id, `Deleted team assignment with ID: ${assignmentId}`);
        res.json({message: 'Team assignment deleted successfully'});
    } else {
        res.status(404).json({error: 'Team assignment not found'});
    }
});

module.exports = router;
