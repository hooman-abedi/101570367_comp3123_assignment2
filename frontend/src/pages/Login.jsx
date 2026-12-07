import { useState } from 'react';
import { Card, Form, Button, Alert, Spinner } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { validateLogin } from '../utils/validators';
import { getErrorMessage } from '../utils/errors';

export default function Login() {
  const { login, authMessage, clearAuthMessage } = useAuth();
  const notify = useToast();
  const navigate = useNavigate();

  const [values, setValues] = useState({ identifier: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setValues((v) => ({ ...v, [e.target.name]: e.target.value }));
    setErrors((er) => ({ ...er, [e.target.name]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError(null);
    clearAuthMessage();
    const v = validateLogin(values);
    setErrors(v);
    if (Object.keys(v).length) return;

    setSubmitting(true);
    try {
      const user = await login(values.identifier.trim(), values.password);
      notify(`Welcome back, ${user.username}!`);
      navigate('/employees', { replace: true });
    } catch (err) {
      setServerError(getErrorMessage(err));
      setSubmitting(false);
    }
  };

  return (
    <Card className="auth-card page-card">
      <Card.Body className="p-4">
        <h1 className="h3 mb-1">Log in</h1>
        <p className="text-muted mb-4">Manage your employees.</p>

        {authMessage && (
          <Alert variant="warning" role="status">
            {authMessage}
          </Alert>
        )}
        {serverError && (
          <Alert variant="danger" role="alert">
            {serverError}
          </Alert>
        )}

        <Form noValidate onSubmit={handleSubmit}>
          <Form.Group className="mb-3" controlId="login-identifier">
            <Form.Label>Username or email</Form.Label>
            <Form.Control
              name="identifier"
              value={values.identifier}
              onChange={handleChange}
              isInvalid={Boolean(errors.identifier)}
              autoComplete="username"
              autoFocus
            />
            <Form.Control.Feedback type="invalid">{errors.identifier}</Form.Control.Feedback>
          </Form.Group>

          <Form.Group className="mb-4" controlId="login-password">
            <Form.Label>Password</Form.Label>
            <Form.Control
              type="password"
              name="password"
              value={values.password}
              onChange={handleChange}
              isInvalid={Boolean(errors.password)}
              autoComplete="current-password"
            />
            <Form.Control.Feedback type="invalid">{errors.password}</Form.Control.Feedback>
          </Form.Group>

          <Button type="submit" className="btn-brand w-100" disabled={submitting}>
            {submitting ? (
              <>
                <Spinner size="sm" animation="border" className="me-2" aria-hidden="true" />
                Logging in…
              </>
            ) : (
              'Log in'
            )}
          </Button>
        </Form>

        <p className="text-center mt-3 mb-0">
          No account? <Link to="/signup">Sign up</Link>
        </p>
      </Card.Body>
    </Card>
  );
}
