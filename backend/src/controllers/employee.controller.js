const Employee = require('../models/Employee');
const AppError = require('../utils/AppError');
const { removeFile, toPublicPath } = require('../middleware/upload');

const FIELDS = ['first_name', 'last_name', 'email', 'position', 'salary', 'date_of_joining', 'department'];

// Escape regex metacharacters so user input is always matched literally
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Finds an employee owned by the current user.
// 404 if it doesn't exist, 403 if it belongs to someone else.
async function findOwned(eid, userId) {
  const emp = await Employee.findById(eid);
  if (!emp) throw new AppError(404, 'Employee not found.');
  if (String(emp.owner) !== String(userId)) {
    throw new AppError(403, 'You do not have permission to access this employee.');
  }
  return emp;
}

// GET /api/v1/emp/employees -> 200
async function listEmployees(req, res, next) {
  try {
    const employees = await Employee.find({ owner: req.user.id }).sort({ created_at: -1 });
    res.status(200).json(employees);
  } catch (err) {
    next(err);
  }
}

// GET /api/v1/emp/employees/search?department=&position= -> 200 (empty array when nothing matches)
async function searchEmployees(req, res, next) {
  try {
    const filter = { owner: req.user.id };
    const department = (req.query.department || '').trim();
    const position = (req.query.position || '').trim();
    if (department) filter.department = { $regex: escapeRegex(department), $options: 'i' };
    if (position) filter.position = { $regex: escapeRegex(position), $options: 'i' };

    const employees = await Employee.find(filter).sort({ created_at: -1 });
    res.status(200).json(employees);
  } catch (err) {
    next(err);
  }
}

// POST /api/v1/emp/employees -> 201
async function createEmployee(req, res, next) {
  try {
    const data = {};
    FIELDS.forEach((f) => {
      if (req.body[f] !== undefined) data[f] = req.body[f];
    });
    data.owner = req.user.id;
    data.profile_picture = toPublicPath(req.file);

    const emp = await Employee.create(data);
    res.status(201).json({
      message: 'Employee created successfully.',
      employee_id: emp._id,
      employee: emp,
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/v1/emp/employees/:eid -> 200
async function getEmployee(req, res, next) {
  try {
    const emp = await findOwned(req.params.eid, req.user.id);
    res.status(200).json(emp);
  } catch (err) {
    next(err);
  }
}

// PUT /api/v1/emp/employees/:eid -> 200
async function updateEmployee(req, res, next) {
  try {
    const emp = await findOwned(req.params.eid, req.user.id);

    FIELDS.forEach((f) => {
      if (req.body[f] !== undefined) emp[f] = req.body[f];
    });

    const oldPicture = emp.profile_picture;
    const removePicture = req.body.remove_picture === 'true' || req.body.remove_picture === true;
    if (req.file) emp.profile_picture = toPublicPath(req.file);
    else if (removePicture) emp.profile_picture = null;

    await emp.save();

    // Delete the replaced/removed image only after the update succeeded
    if (oldPicture && oldPicture !== emp.profile_picture) removeFile(oldPicture);

    res.status(200).json({ message: 'Employee details updated successfully.', employee: emp });
  } catch (err) {
    next(err);
  }
}

// DELETE /api/v1/emp/employees?eid=xxx -> 204
async function deleteEmployee(req, res, next) {
  try {
    const emp = await findOwned(req.query.eid, req.user.id);
    await emp.deleteOne();
    if (emp.profile_picture) removeFile(emp.profile_picture);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listEmployees,
  searchEmployees,
  createEmployee,
  getEmployee,
  updateEmployee,
  deleteEmployee,
};
