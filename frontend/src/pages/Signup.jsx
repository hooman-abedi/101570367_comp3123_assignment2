import { useState } from 'react';
import { Card, Form, Button, Alert, Spinner } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { signupRequest } from '../api/auth';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { validateSignup } from '../utils/validators';
import { getErrorMessage, getFieldErrors } from '../utils/errors';

export default function Signup() {
  const { login } = useAuth();
  const notify = useToast();
  const navigate = useNavigate();

  const [values, setValues] = useState({ username: '', email: '', password: '', confirmPassword: '' });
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
    const v = validateSignup(values);
    setErrors(v);
    if (Object.keys(v).length) return;

    setSubmitting(true);
    try {
      await signupRequest({
        username: values.username.trim(),
        email: values.email.trim(),
        password: values.password,
      });
      notify('Account created. You are now logged in.');
      try {
        await login(values.username.trim(), values.password);
        navigate('/employees', { replace: true });
      } catch {
        navigate('/login', { replace: true });
      }
    } catch (err) {
      setServerError(getErrorMessage(err));
      setErrors(getFieldErrors(err));
      setSubmitting(false);
    }
  };

  const field = (name, label, props) => (
    <Form.Group className="mb-3" controlId={`signup-${name}`}>
      <Form.Label>{label}</Form.Label>
      <Form.Control name={name} value={values[name]} onChange={handleChange} isInvalid={Boolean(errors[name])} {...props} />
      <Form.Control.Feedback type="invalid">{errors[name]}</Form.Control.Feedback>
    </Form.Group>
  );

  return (
    <Card className="auth-card page-card">
      <Card.Body className="p-4">
        <h1 className="h3 mb-1">Create account</h1>
        <p className="text-muted mb-4">Sign up to start managing employees.</p>

        {serverError && (
          <Alert variant="danger" role="alert">
            {serverError}
          </Alert>
        )}

        <Form noValidate onSubmit={handleSubmit}>
          {field('username', 'Username', { autoComplete: 'username', autoFocus: true })}
          {field('email', 'Email', { type: 'email', autoComplete: 'email' })}
          {field('password', 'Password', { type: 'password', autoComplete: 'new-password' })}
          <Form.Text className="d-block mt-n2 mb-3" muted>
            8-64 characters, with at least one letter and one number.
          </Form.Text>
          {field('confirmPassword', 'Confirm password', { type: 'password', autoComplete: 'new-password' })}

          <Button type="submit" className="btn-brand w-100 mt-2" disabled={submitting}>
            {submitting ? (
              <>
                <Spinner size="sm" animation="border" className="me-2" aria-hidden="true" />
                Creating account…
              </>
            ) : (
              'Sign up'
            )}
          </Button>
        </Form>

        <p className="text-center mt-3 mb-0">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </Card.Body>
    </Card>
  );
}
