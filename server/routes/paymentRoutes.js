const express = require('express');
const router = express.Router();

router.post('/pay', (req, res) => {
  const { amount, campaignId, userId } = req.body;

  const transactionId = 'MOCK_TXN_' + Date.now();

  res.json({
    success: true,
    message: 'Mock payment processed.',
    transactionId,
    campaignId,
    userId,
    amount
  });
});

module.exports = router;
