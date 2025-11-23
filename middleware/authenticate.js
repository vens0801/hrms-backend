const jwt = require('jsonwebtoken');
const SECRET_KEY = 'your_secret_key';

const authenticate = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    let jwtToken;
    if (authHeader !== undefined) {
        jwtToken = authHeader.split(' ')[1];
    }
    if (jwtToken === undefined) {
        return res.status(401).json({error: 'Invalid JWT Token'});
    }
    const payload = jwt.verify(jwtToken, SECRET_KEY, (error, payload) => {
        if (error) {
            return res.status(401).json({error: 'Invalid JWT Token'});
        }
        req.user = payload;
        next();
    });
}

module.exports = authenticate;
        

            