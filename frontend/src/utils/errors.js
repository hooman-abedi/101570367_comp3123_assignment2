import axios from 'axios';

// Turns any failed request into a friendly message. Never exposes stack traces or raw objects.
export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (axios.isCancel(error)) return null;
  if (!error?.response) {
    if (error?.code === 'ECONNABORTED') return 'The server took too long to respond. Please try again.';
    return 'Cannot reach the server. Check your connection or try again shortly.';
  }
  const { status, data } = error.response;
  const serverMsg = typeof data?.message === 'string' ? data.message : null;

  switch (status) {
    case 400:
      return serverMsg || 'Some of the information entered is invalid.';
    case 401:
      return serverMsg || 'Please log in again.';
    case 403:
      return 'You do not have permission to access this employee.';
    case 404:
      return serverMsg || 'The requested record was not found.';
    case 409:
      return serverMsg || 'This record already exists.';
    case 413:
      return 'The uploaded file is too large.';
    case 429:
      return serverMsg || 'Too many attempts. Please wait a few minutes and try again.';
    default:
      if (status >= 500) return 'The server had a problem. Please try again later.';
      return serverMsg || fallback;
  }
}

// Maps backend { errors: [{ field, message }] } into { field: message }
export function getFieldErrors(error) {
  const list = error?.response?.data?.errors;
  if (!Array.isArray(list)) return {};
  return list.reduce((acc, e) => {
    if (e.field && !acc[e.field]) acc[e.field] = e.message;
    return acc;
  }, {});
}
