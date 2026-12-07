const express = require('express');
const { body, query, param } = require('express-validator');
const { authenticate } = require('../middleware/auth');
const { uploadProfilePicture } = require('../middleware/upload');
const validate = require('../middleware/validate');
const ctrl = require('../controllers/employee.controller');

const router = express.Router();

// Every employee route requires a valid JWT
router.use(authenticate);

const text = (field, label, optional) => {
  let chain = body(field);
  chain = optional ? chain.optional() : chain.exists({ values: 'falsy' }).withMessage(`${label} is required.`);
  return chain
    .isString().withMessage(`${label} must be text.`)
    .trim()
    .isLength({ min: 1, max: 50 }).withMessage(`${label} must be 1-50 characters.`);
};

const employeeRules = (optional = false) => [
  text('first_name', 'First name', optional),
  text('last_name', 'Last name', optional),
  text('position', 'Position', optional),
  text('department', 'Department', optional),
  (optional ? body('email').optional() : body('email').exists({ values: 'falsy' }).withMessage('Email is required.'))
    .isString().trim().isEmail().withMessage('A valid email is required.').normalizeEmail({ gmail_remove_dots: false }),
  (optional ? body('salary').optional() : body('salary').exists({ values: 'falsy' }).withMessage('Salary is required.'))
    .isFloat({ min: 0, max: 100000000 }).withMessage('Salary must be a positive number.')
    .toFloat(),
  (optional
    ? body('date_of_joining').optional()
    : body('date_of_joining').exists({ values: 'falsy' }).withMessage('Date of joining is required.'))
    .isISO8601().withMessage('Date of joining must be a valid date (YYYY-MM-DD).')
    .toDate(),
];

const idParam = param('eid').isMongoId().withMessage('Invalid employee id.');

// GET /employees
router.get('/employees', ctrl.listEmployees);

// GET /employees/search?department=&position=  (must be declared before /employees/:eid)
router.get(
  '/employees/search',
  [
    query('department').optional().isString().trim().isLength({ max: 50 }).withMessage('Department filter is too long.'),
    query('position').optional().isString().trim().isLength({ max: 50 }).withMessage('Position filter is too long.'),
    query().custom((q) => {
      if (!(q.department && String(q.department).trim()) && !(q.position && String(q.position).trim())) {
        throw new Error('Provide a department and/or position to search.');
      }
      return true;
    }),
  ],
  validate,
  ctrl.searchEmployees
);

// POST /employees (multipart/form-data with optional "profile_picture")
router.post('/employees', uploadProfilePicture, employeeRules(false), validate, ctrl.createEmployee);

// GET /employees/:eid
router.get('/employees/:eid', idParam, validate, ctrl.getEmployee);

// PUT /employees/:eid (multipart/form-data, picture optional)
router.put('/employees/:eid', uploadProfilePicture, idParam, employeeRules(true), validate, ctrl.updateEmployee);

// DELETE /employees?eid=xxx -> 204
router.delete(
  '/employees',
  query('eid').exists({ values: 'falsy' }).withMessage('Query parameter eid is required.').bail().isMongoId().withMessage('Invalid employee id.'),
  validate,
  ctrl.deleteEmployee
);

module.exports = router;
