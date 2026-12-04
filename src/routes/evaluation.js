const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const { ensureAuthenticated } = require('../middleware/auth');

router.get('/evaluation', ensureAuthenticated, (req, res, next) => {
    try {
        const artifactPath = path.resolve(__dirname, '../../ml/artifacts/heldout_evaluation.json');
        if (!fs.existsSync(artifactPath)) {
            const err = new Error('Held-out evaluation artifact not found');
            err.status = 503;
            throw err;
        }
        const evaluation = JSON.parse(fs.readFileSync(artifactPath, 'utf8'));
        res.render('evaluation/index', {
            title: 'Model Evaluation & Validation Transparency',
            evaluation,
            user: req.session.user
        });
    } catch (err) {
        next(err);
    }
});

module.exports = router;