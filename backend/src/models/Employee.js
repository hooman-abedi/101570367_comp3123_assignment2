const mongoose = require('mongoose');

const employeeSchema = new mongoose.Schema(
  {
    first_name: { type: String, required: true, trim: true, maxlength: 50 },
    last_name: { type: String, required: true, trim: true, maxlength: 50 },
    email: { type: String, required: true, trim: true, lowercase: true },
    position: { type: String, required: true, trim: true, maxlength: 50 },
    salary: { type: Number, required: true, min: 0 },
    date_of_joining: { type: Date, required: true },
    department: { type: String, required: true, trim: true, maxlength: 50 },
    // Relative path such as "/uploads/3f2b...e1.png" (the image bytes live on disk, not in MongoDB)
    profile_picture: { type: String, default: null },
    // Owner is always taken from the verified JWT, never from the request body
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);

// An employee email only has to be unique within one user's records
employeeSchema.index({ owner: 1, email: 1 }, { unique: true });

employeeSchema.set('toJSON', {
  transform(doc, ret) {
    ret.employee_id = ret._id;
    delete ret._id;
    delete ret.__v;
    delete ret.owner;
    return ret;
  },
});

module.exports = mongoose.model('Employee', employeeSchema);
