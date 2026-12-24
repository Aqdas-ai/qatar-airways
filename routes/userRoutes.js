const express = require('express');

const requireSelf = require('../middleware/requireSelf');
const router = express.Router();

const {
    registerUser,
    loginUser,
    getUser,
    updateUser,
    deleteUser
} = require('../controllers/userController');

router.post('/', registerUser);
router.post('/login', loginUser);
router.get('/:id', requireSelf, getUser);
router.patch('/:id', requireSelf, updateUser);
router.delete('/:id', requireSelf, deleteUser);

router.post('/logout', (req, res) => req.session.destroy(() => res.json({ message: 'Logged out' })));

module.exports = router;
