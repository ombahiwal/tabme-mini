const express = require('express');

const router = express.Router();

router.get('/', (req, res) => {
  res.status(200).json({ status: true, service: 'payment-service' });
});

router.post('/api/charge', (req, res) => {
  res.status(200).json({ status: true });
});

module.exports = router;
