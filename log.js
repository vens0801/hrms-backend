const db = require('./db');

const logAction = async (orgId, userId, action) => {
    const insertLogQuery = `INSERT INTO logs (organisation_id, user_id, action) VALUES (?, ?, ?)`;
    await db.run(insertLogQuery, [orgId, userId, action]);
}

module.exports = logAction;