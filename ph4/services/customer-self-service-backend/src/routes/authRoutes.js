const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const createServiceClient = require('../../../../shared/ServiceClient');
const { AppError } = require('../../../../shared/errorHandler');
const router = express.Router();

const coreClient = createServiceClient('customer-core', process.env.CUSTOMER_CORE_URL);
const validate = (req, res, next) => { const e = validationResult(req); if (!e.isEmpty()) return res.status(400).json({ errors: e.array() }); next(); };

router.post('/register',
  [body('email').isEmail(), body('password').isLength({min:6}), body('firstname').notEmpty(), body('lastname').notEmpty(),
   body('address.streetAddress').notEmpty(), body('address.postalCode').notEmpty(), body('address.city').notEmpty()],
  validate,
  async (req, res, next) => {
    try {
      if (await User.findOne({ email: req.body.email })) throw new AppError('Email taken', 409);

      // Create customer in Customer Core via REST
      const custRes = await coreClient.post('/api/customers', {
        firstname: req.body.firstname, lastname: req.body.lastname,
        birthday: req.body.birthday, email: req.body.email,
        phoneNumber: req.body.phoneNumber, address: req.body.address,
      });
      const customerId = custRes.data.data.customer.customerId;

      const user = await User.create({ email: req.body.email, password: req.body.password, customerId });
      res.status(201).json({ status: 'success', data: { user, customerId, token: user.generateToken() } });
    } catch (err) { next(err); }
  }
);

router.post('/login',
  [body('email').isEmail(), body('password').notEmpty()], validate,
  async (req, res, next) => {
    try {
      const user = await User.findOne({ email: req.body.email }).select('+password');
      if (!user || !(await user.comparePassword(req.body.password))) throw new AppError('Invalid credentials', 401);
      res.json({ status: 'success', data: { user, token: user.generateToken() } });
    } catch (err) { next(err); }
  }
);

module.exports = router;
