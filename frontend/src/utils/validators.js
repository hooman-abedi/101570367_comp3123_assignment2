// Client-side rules mirror the backend. The backend stays authoritative.
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const USERNAME_RE = /^[A-Za-z0-9_]{3,30}$/;
export const PASSWORD_RE = /^(?=.*[A-Za-z])(?=.*\d).{8,64}$/;

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const MAX_IMAGE_MB = 2;

export function validateSignup({ username, email, password, confirmPassword }) {
  const e = {};
  if (!username.trim()) e.username = 'Username is required.';
  else if (!USERNAME_RE.test(username.trim())) e.username = 'Username must be 3-30 characters: letters, numbers or underscore.';
  if (!email.trim()) e.email = 'Email is required.';
  else if (!EMAIL_RE.test(email.trim())) e.email = 'Enter a valid email address.';
  if (!password) e.password = 'Password is required.';
  else if (!PASSWORD_RE.test(password)) e.password = 'Password must be 8-64 characters and include at least one letter and one number.';
  if (confirmPassword !== password) e.confirmPassword = 'Passwords do not match.';
  return e;
}

export function validateLogin({ identifier, password }) {
  const e = {};
  if (!identifier.trim()) e.identifier = 'Username or email is required.';
  else if (identifier.includes('@') && !EMAIL_RE.test(identifier.trim())) e.identifier = 'Enter a valid email address.';
  if (!password) e.password = 'Password is required.';
  return e;
}

export function validateEmployee(v) {
  const e = {};
  const req = (k, label) => {
    if (!String(v[k] ?? '').trim()) e[k] = `${label} is required.`;
    else if (String(v[k]).trim().length > 50) e[k] = `${label} must be at most 50 characters.`;
  };
  req('first_name', 'First name');
  req('last_name', 'Last name');
  req('position', 'Position');
  req('department', 'Department');
  if (!String(v.email ?? '').trim()) e.email = 'Email is required.';
  else if (!EMAIL_RE.test(v.email.trim())) e.email = 'Enter a valid email address.';
  if (v.salary === '' || v.salary === null || v.salary === undefined) e.salary = 'Salary is required.';
  else if (Number.isNaN(Number(v.salary)) || Number(v.salary) < 0) e.salary = 'Salary must be a positive number.';
  if (!v.date_of_joining) e.date_of_joining = 'Date of joining is required.';
  return e;
}

export function validateImage(file) {
  if (!file) return null;
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) return 'Only JPEG, PNG or WebP images are allowed.';
  if (file.size > MAX_IMAGE_MB * 1024 * 1024) return `Image must be ${MAX_IMAGE_MB} MB or smaller.`;
  return null;
}
