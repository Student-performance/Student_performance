const router = require('express').Router();
const { ensureAuthenticated } = require('../middleware/auth');

router.get('/help', ensureAuthenticated, (req, res) =>
    res.render('help/index', { title: 'Help' })
);

module.exports = router;