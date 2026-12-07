import api from './client';

export const signupRequest = (data) => api.post('/user/signup', data).then((r) => r.data);

// identifier may be a username or an email
export const loginRequest = (identifier, password) => {
  const body = identifier.includes('@') ? { email: identifier, password } : { username: identifier, password };
  return api.post('/user/login', body).then((r) => r.data);
};
