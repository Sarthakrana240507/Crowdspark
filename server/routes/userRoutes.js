const express = require('express');
const router = express.Router();

const auth = require('../middleware/auth');
const verifyRole = require('../middleware/verifyRole');

const { getAllUsers } = require('../controllers/userController');

router.get('/admin/users', auth, verifyRole(['admin']), getAllUsers);

module.exports = router;
