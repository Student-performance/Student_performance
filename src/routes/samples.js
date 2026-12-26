const express = require('express');
const router = express.Router();
const path = require('path');

router.get('/samples/student_sample.csv', (req, res) => {
  const filePath = path.resolve(__dirname, '../../public/samples/student_sample.csv');
  res.download(filePath, 'synthetic_student_sample.csv');
});

module.exports = router;
