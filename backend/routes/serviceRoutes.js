const express = require('express');
const {
  getServices,
  getServiceById,
  createService,
  updateService,
  deleteService,
} = require('../controllers/serviceController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { serviceValidator } = require('../validators/validators');

const router = express.Router();

router.get('/', getServices);
router.get('/:id', getServiceById);
router.post('/', protect, authorize('admin', 'provider'), serviceValidator, createService);
router.put('/:id', protect, authorize('admin', 'provider'), updateService);
router.delete('/:id', protect, authorize('admin'), deleteService);

module.exports = router;

