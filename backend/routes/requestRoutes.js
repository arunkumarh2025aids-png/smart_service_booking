const express = require('express');
const {
  createServiceRequest,
  getServiceRequests,
} = require('../controllers/requestController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.post('/', createServiceRequest);
router.get('/', getServiceRequests);

module.exports = router;

