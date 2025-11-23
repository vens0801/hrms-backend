const {db} = require('../db');
const express = require('express');
const authenticate = require('../middleware/authenticate');
const logAction = require('../log');

const router = express.Router();


// Get all employees
router.get('/', authenticate, async (req, res) => {
    const orgId = req.user.organisation_id;
    const getEmployeesQuery = `SELECT * FROM employees WHERE organisation_id = ?`;
    const employees = await db.all(getEmployeesQuery, [orgId]);
    await logAction(orgId, req.user.id, 'Fetched all employees');
    res.json(employees);
});

// get employee by id
router.get('/:id', authenticate, async (req, res) => {
    const orgId = req.user.organisation_id;
    const empId = req.params.id;
    const getEmployeeQuery = `SELECT * FROM employees WHERE id = ? AND organisation_id = ?`;
    const employee = await db.get(getEmployeeQuery, [empId, orgId]);
    if (employee) {
        await logAction(orgId, req.user.id, `Fetched employee with ID: ${empId}`);
        res.json(employee);
    } else {
        res.status(404).json({error: 'Employee not found'});
    }
});

// Create a new employee
router.post('/', authenticate, async (req, res) => {
   const {organisation_id, first_name, last_name, email, phone} = req.body;
   const createEmployeeQuery = `INSERT INTO employees (organisation_id, first_name, last_name, email, phone) VALUES (?, ?, ?, ?, ?)`;
   const result = await db.run(createEmployeeQuery, [organisation_id, first_name, last_name, email, phone]);
   await logAction(organisation_id, req.user.id, `Created new employee with ID: ${result.lastID}`);
   res.status(201).json({id: result.lastID});
});

// Update an existing employee
router.put('/:id', authenticate, async (req, res) => {
    const empId = req.params.id;
    const {first_name, last_name, email, phone} = req.body;
    const updateEmployeeQuery = `UPDATE employees SET first_name = ?, last_name = ?, email = ?, phone = ? WHERE id = ? AND organisation_id = ?`;
    const orgId = req.user.organisation_id;
    const result = await db.run(updateEmployeeQuery, [first_name, last_name, email, phone, empId, orgId]);
    if (result.changes > 0) {
        await logAction(orgId, req.user.id, `Updated employee with ID: ${empId}`);
        res.json({message: 'Employee updated successfully'});
    } else {
        res.status(404).json({error: 'Employee not found or no changes made'});
    }
});

// Delete an employee

router.delete('/:id', authenticate, async (req, res) => {
    const empId = req.params.id;
    const orgId = req.user.organisation_id;
    const deleteEmployeeQuery = `DELETE FROM employees WHERE id = ? AND organisation_id = ?`;
    const result = await db.run(deleteEmployeeQuery, [empId, orgId]);
    if (result.changes > 0) {
        await logAction(orgId, req.user.id, `Deleted employee with ID: ${empId}`);
        res.json({message: 'Employee deleted successfully'});
    } else {
        res.status(404).json({error: 'Employee not found'});
    }
});

module.exports = router;



