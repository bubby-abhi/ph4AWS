const express = require('express');
const { body, validationResult } = require('express-validator');
const Customer = require('../models/Customer');
const { AppError } = require('../../../../shared/errorHandler');
const router = express.Router();

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ status: 'error', errors: errors.array() });
  next();
};

/**
 * @swagger
 * /api/customers:
 *   get:
 *     summary: List customers (paginated, searchable)
 *     tags: [Customers]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 10 }
 *       - in: query
 *         name: search
 *         schema: { type: string }
 */
router.get('/', async (req, res, next) => {
  try {
    const page  = Math.max(1, +req.query.page || 1);
    const limit = Math.min(100, Math.max(1, +req.query.limit || 10));
    const skip  = (page - 1) * limit;
    const filter = req.query.search ? { $text: { $search: req.query.search } } : {};

    const [customers, total] = await Promise.all([
      Customer.find(filter).sort({ lastname: 1 }).skip(skip).limit(limit).lean(),
      Customer.countDocuments(filter),
    ]);

    res.json({
      status: 'success',
      data: { customers, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } },
    });
  } catch (err) { next(err); }
});

/**
 * @swagger
 * /api/customers/{customerId}:
 *   get:
 *     summary: Get customer by ID
 *     tags: [Customers]
 */
router.get('/:customerId', async (req, res, next) => {
  try {
    const customer = await Customer.findOne({ customerId: req.params.customerId }).lean();
    if (!customer) throw new AppError('Customer not found', 404);
    res.json({ status: 'success', data: { customer } });
  } catch (err) { next(err); }
});

/**
 * @swagger
 * /api/customers:
 *   post:
 *     summary: Create customer
 *     tags: [Customers]
 */
router.post('/',
  [
    body('firstname').notEmpty().trim(),
    body('lastname').notEmpty().trim(),
    body('email').isEmail(),
    body('address.streetAddress').notEmpty(),
    body('address.postalCode').notEmpty(),
    body('address.city').notEmpty(),
  ],
  validate,
  async (req, res, next) => {
    try {
      const customer = await Customer.create({
        customerId: Customer.genId(),
        firstname: req.body.firstname, lastname: req.body.lastname,
        birthday: req.body.birthday || null,
        email: req.body.email, phoneNumber: req.body.phoneNumber || null,
        address: req.body.address,
      });
      res.status(201).json({ status: 'success', data: { customer } });
    } catch (err) { next(err); }
  }
);

/**
 * @swagger
 * /api/customers/{customerId}:
 *   put:
 *     summary: Update customer profile
 *     tags: [Customers]
 */
router.put('/:customerId', async (req, res, next) => {
  try {
    const customer = await Customer.findOne({ customerId: req.params.customerId });
    if (!customer) throw new AppError('Customer not found', 404);
    await customer.updateProfile(req.body);
    res.json({ status: 'success', data: { customer } });
  } catch (err) { next(err); }
});

/**
 * @swagger
 * /api/customers/{customerId}/address:
 *   patch:
 *     summary: Change customer address
 *     tags: [Customers]
 */
router.patch('/:customerId/address',
  [body('streetAddress').notEmpty(), body('postalCode').notEmpty(), body('city').notEmpty()],
  validate,
  async (req, res, next) => {
    try {
      const customer = await Customer.findOne({ customerId: req.params.customerId });
      if (!customer) throw new AppError('Customer not found', 404);
      await customer.moveToAddress(req.body);
      res.json({ status: 'success', data: { customer } });
    } catch (err) { next(err); }
  }
);

router.delete('/:customerId', async (req, res, next) => {
  try {
    const result = await Customer.findOneAndDelete({ customerId: req.params.customerId });
    if (!result) throw new AppError('Customer not found', 404);
    res.json({ status: 'success', message: 'Deleted' });
  } catch (err) { next(err); }
});

module.exports = router;
