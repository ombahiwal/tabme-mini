const express = require('express');

const router = express.Router();

router.get('/', (req, res) => {
  res.status(200).json({ status: true, message: 'Tabme API index' });
});

router.post('/', (req, res) => {
  res.status(200).json({ received: true });
});

module.exports = router;
