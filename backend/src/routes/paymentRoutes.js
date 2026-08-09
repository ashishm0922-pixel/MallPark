const express = require('express');
const { createPayment, getPaymentById, getPaymentsBySession } = require('../controllers/paymentController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(protect);

router.post('/', authorize('employee', 'manager', 'admin'), createPayment);
router.get('/session/:sessionId', getPaymentsBySession);
router.get('/:id', getPaymentById);

module.exports = router;
