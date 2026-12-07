import { useEffect, useRef, useState } from 'react';
import { Form, Row, Col, Button, Spinner, Alert } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import Avatar from './Avatar';
import { validateEmployee, validateImage, ALLOWED_IMAGE_TYPES, MAX_IMAGE_MB } from '../utils/validators';
import { pictureUrl } from '../api/client';

const EMPTY = {
  first_name: '',
  last_name: '',
  email: '',
  position: '',
  department: '',
  salary: '',
  date_of_joining: '',
};

/**
 * Shared Add / Update form.
 * onSubmit(values, file, removePicture) must return a promise; it should throw the axios error on failure.
 * serverError / serverFieldErrors come from the parent after a failed request.
 */
export default function EmployeeForm({
  initialValues,
  existingPicture,
  submitLabel,
  onSubmit,
  submitting,
  serverError,
  serverFieldErrors = {},
}) {
  const [values, setValues] = useState({ ...EMPTY, ...initialValues });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState(false);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [fileError, setFileError] = useState(null);
  const [removePicture, setRemovePicture] = useState(false);
  const fileInput = useRef(null);

  // Merge backend field errors (e.g. duplicate email) into the form
  useEffect(() => {
    if (Object.keys(serverFieldErrors).length) setErrors((e) => ({ ...e, ...serverFieldErrors }));
  }, [serverFieldErrors]);

  // Release the object URL when the preview changes or the form unmounts
  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    const next = { ...values, [name]: value };
    setValues(next);
    if (touched) setErrors(validateEmployee(next));
  };

  const handleFile = (e) => {
    const f = e.target.files?.[0] || null;
    const err = validateImage(f);
    setFileError(err);
    if (err || !f) {
      setFile(null);
      setPreview(null);
      if (fileInput.current) fileInput.current.value = '';
      return;
    }
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setRemovePicture(false);
  };

  const clearFile = () => {
    setFile(null);
    setPreview(null);
    setFileError(null);
    if (fileInput.current) fileInput.current.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched(true);
    const v = validateEmployee(values);
    setErrors(v);
    if (Object.keys(v).length || fileError) return;
    await onSubmit(values, file, removePicture);
  };

  const field = (name, label, props = {}) => (
    <Form.Group as={Col} md={6} className="mb-3" controlId={`emp-${name}`}>
      <Form.Label>{label}</Form.Label>
      <Form.Control
        name={name}
        value={values[name]}
        onChange={handleChange}
        isInvalid={Boolean(errors[name])}
        aria-describedby={errors[name] ? `emp-${name}-error` : undefined}
        {...props}
      />
      <Form.Control.Feedback type="invalid" id={`emp-${name}-error`}>
        {errors[name]}
      </Form.Control.Feedback>
    </Form.Group>
  );

  const currentPicture = removePicture ? null : preview || pictureUrl(existingPicture);

  return (
    <Form noValidate onSubmit={handleSubmit}>
      {serverError && (
        <Alert variant="danger" role="alert">
          {serverError}
        </Alert>
      )}

      <Row className="mb-2 align-items-center g-3">
        <Col xs="auto">
          <Avatar employee={values} src={currentPicture} size={120} className="preview-box" />
        </Col>
        <Col>
          <Form.Group controlId="emp-profile_picture">
            <Form.Label>Profile picture {existingPicture ? '(choose a file to replace it)' : '(optional)'}</Form.Label>
            <Form.Control
              ref={fileInput}
              type="file"
              accept={ALLOWED_IMAGE_TYPES.join(',')}
              onChange={handleFile}
              isInvalid={Boolean(fileError)}
              aria-describedby="emp-picture-help"
            />
            <Form.Control.Feedback type="invalid">{fileError}</Form.Control.Feedback>
            <Form.Text id="emp-picture-help" muted>
              JPEG, PNG or WebP, up to {MAX_IMAGE_MB} MB. A preview appears before you save.
            </Form.Text>
          </Form.Group>
          <div className="d-flex gap-2 mt-2">
            {file && (
              <Button size="sm" variant="outline-secondary" onClick={clearFile}>
                Undo new picture
              </Button>
            )}
            {existingPicture && !file && (
              <Form.Check
                type="checkbox"
                id="emp-remove-picture"
                label="Remove current picture"
                checked={removePicture}
                onChange={(e) => setRemovePicture(e.target.checked)}
              />
            )}
          </div>
        </Col>
      </Row>

      <Row>
        {field('first_name', 'First name', { autoComplete: 'given-name', maxLength: 50 })}
        {field('last_name', 'Last name', { autoComplete: 'family-name', maxLength: 50 })}
      </Row>
      <Row>
        {field('email', 'Email', { type: 'email', autoComplete: 'email' })}
        {field('position', 'Position', { maxLength: 50, placeholder: 'e.g. Software Developer' })}
      </Row>
      <Row>
        {field('department', 'Department', { maxLength: 50, placeholder: 'e.g. Engineering' })}
        {field('salary', 'Salary (CAD)', { type: 'number', min: 0, step: '0.01', inputMode: 'decimal' })}
      </Row>
      <Row>{field('date_of_joining', 'Date of joining', { type: 'date' })}</Row>

      <div className="d-flex gap-2 justify-content-end">
        <Button as={Link} to="/employees" variant="outline-secondary" disabled={submitting}>
          Cancel
        </Button>
        <Button type="submit" className="btn-brand" disabled={submitting}>
          {submitting ? (
            <>
              <Spinner size="sm" animation="border" className="me-2" aria-hidden="true" />
              Saving…
            </>
          ) : (
            submitLabel
          )}
        </Button>
      </div>
    </Form>
  );
}
