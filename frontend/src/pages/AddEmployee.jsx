import { useState } from 'react';
import { Card } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import EmployeeForm from '../components/EmployeeForm';
import { createEmployee } from '../api/employees';
import { getErrorMessage, getFieldErrors } from '../utils/errors';
import { useToast } from '../context/ToastContext';

export default function AddEmployee() {
  const navigate = useNavigate();
  const notify = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});

  const handleSubmit = async (values, file) => {
    setSubmitting(true);
    setServerError(null);
    try {
      const data = await createEmployee(values, file);
      notify(`${values.first_name} ${values.last_name} was added.`);
      navigate(`/employees/${data.employee_id}`, { replace: true });
    } catch (err) {
      setServerError(getErrorMessage(err));
      setFieldErrors(getFieldErrors(err));
      setSubmitting(false);
    }
  };

  return (
    <Card className="page-card mx-auto" style={{ maxWidth: 820 }}>
      <Card.Body className="p-4">
        <h1 className="h3 mb-4">Add Employee</h1>
        <EmployeeForm
          submitLabel="Save employee"
          onSubmit={handleSubmit}
          submitting={submitting}
          serverError={serverError}
          serverFieldErrors={fieldErrors}
        />
      </Card.Body>
    </Card>
  );
}
