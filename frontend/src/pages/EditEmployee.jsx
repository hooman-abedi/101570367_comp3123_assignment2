import { useEffect, useState } from 'react';
import { Card, Spinner, Alert, Button } from 'react-bootstrap';
import { Link, useNavigate, useParams } from 'react-router-dom';
import EmployeeForm from '../components/EmployeeForm';
import { getEmployee, updateEmployee } from '../api/employees';
import { getErrorMessage, getFieldErrors } from '../utils/errors';
import { toDateInput, fullName } from '../utils/format';
import { useToast } from '../context/ToastContext';

export default function EditEmployee() {
  const { id } = useParams();
  const navigate = useNavigate();
  const notify = useToast();

  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    getEmployee(id, controller.signal)
      .then(setEmployee)
      .catch((err) => {
        const msg = getErrorMessage(err);
        if (msg) setLoadError(msg);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [id]);

  const handleSubmit = async (values, file, removePicture) => {
    setSubmitting(true);
    setServerError(null);
    try {
      await updateEmployee(id, values, file, removePicture);
      notify(`${values.first_name} ${values.last_name} was updated.`);
      navigate(`/employees/${id}`);
    } catch (err) {
      setServerError(getErrorMessage(err));
      setFieldErrors(getFieldErrors(err));
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-5" role="status">
        <Spinner animation="border" />
        <div className="text-muted mt-2">Loading employee…</div>
      </div>
    );
  }

  if (loadError) {
    return (
      <Alert variant="danger" role="alert">
        <Alert.Heading as="h1" className="h5">
          Unable to edit this employee
        </Alert.Heading>
        <p>{loadError}</p>
        <Button as={Link} to="/employees" variant="outline-danger">
          Back to employees
        </Button>
      </Alert>
    );
  }

  return (
    <Card className="page-card mx-auto" style={{ maxWidth: 820 }}>
      <Card.Body className="p-4">
        <h1 className="h3 mb-4">Update {fullName(employee)}</h1>
        <EmployeeForm
          initialValues={{
            first_name: employee.first_name,
            last_name: employee.last_name,
            email: employee.email,
            position: employee.position,
            department: employee.department,
            salary: employee.salary,
            date_of_joining: toDateInput(employee.date_of_joining),
          }}
          existingPicture={employee.profile_picture}
          submitLabel="Update employee"
          onSubmit={handleSubmit}
          submitting={submitting}
          serverError={serverError}
          serverFieldErrors={fieldErrors}
        />
      </Card.Body>
    </Card>
  );
}
