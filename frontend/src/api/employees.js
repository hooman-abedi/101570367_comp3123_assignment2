import api from './client';

const FIELDS = ['first_name', 'last_name', 'email', 'position', 'salary', 'date_of_joining', 'department'];

// Builds multipart/form-data so the profile picture travels with the other fields
function toFormData(values, file, removePicture) {
  const fd = new FormData();
  FIELDS.forEach((f) => {
    if (values[f] !== undefined && values[f] !== null) fd.append(f, String(values[f]).trim());
  });
  if (file) fd.append('profile_picture', file);
  if (removePicture) fd.append('remove_picture', 'true');
  return fd;
}

export const getEmployees = (signal) => api.get('/emp/employees', { signal }).then((r) => r.data);

export const searchEmployees = ({ department, position }, signal) => {
  const params = {};
  if (department?.trim()) params.department = department.trim();
  if (position?.trim()) params.position = position.trim();
  return api.get('/emp/employees/search', { params, signal }).then((r) => r.data);
};

export const getEmployee = (id, signal) => api.get(`/emp/employees/${id}`, { signal }).then((r) => r.data);

export const createEmployee = (values, file) =>
  api.post('/emp/employees', toFormData(values, file)).then((r) => r.data);

export const updateEmployee = (id, values, file, removePicture) =>
  api.put(`/emp/employees/${id}`, toFormData(values, file, removePicture)).then((r) => r.data);

export const deleteEmployee = (id) => api.delete('/emp/employees', { params: { eid: id } });
