import { useEffect, useState } from 'react';
import { Card, Row, Col, Spinner, Alert, Button, Badge } from 'react-bootstrap';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Avatar from '../components/Avatar';
import ConfirmDeleteModal from '../components/ConfirmDeleteModal';
import { getEmployee, deleteEmployee } from '../api/employees';
import { getErrorMessage } from '../utils/errors';
import { formatDate, formatDateTime, formatSalary, fullName } from '../utils/format';
import { useToast } from '../context/ToastContext';

function Detail({ label, children }) {
  return (
    <Col sm={6} className="mb-3">
      <div className="detail-label">{label}</div>
      <div className="fs-6 text-break">{children}</div>
    </Col>
  );
}

export default function EmployeeDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const notify = useToast();

  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    getEmployee(id, controller.signal)
      .then(setEmployee)
      .catch((err) => {
        const msg = getErrorMessage(err);
        if (msg) setError(msg);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [id]);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteEmployee(id);
      notify(`${fullName(employee)} was deleted.`);
      navigate('/employees', { replace: true });
    } catch (err) {
      notify(getErrorMessage(err), 'danger');
      setDeleting(false);
      setConfirming(false);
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

  if (error) {
    return (
      <Alert variant="danger" role="alert">
        <Alert.Heading as="h1" className="h5">
          Unable to show this employee
        </Alert.Heading>
        <p>{error}</p>
        <Button as={Link} to="/employees" variant="outline-danger">
          Back to employees
        </Button>
      </Alert>
    );
  }

  return (
    <>
      <Button as={Link} to="/employees" variant="link" className="px-0 mb-2">
        ← Back to employees
      </Button>
      <Card className="page-card mx-auto" style={{ maxWidth: 820 }}>
        <Card.Body className="p-4">
          <div className="d-flex flex-wrap align-items-center gap-3 mb-4">
            <Avatar employee={employee} size={112} />
            <div className="flex-grow-1">
              <h1 className="h3 mb-1">{fullName(employee)}</h1>
              <div className="text-muted">
                {employee.position} <Badge bg="light" text="dark" className="ms-1">{employee.department}</Badge>
              </div>
            </div>
            <div className="d-flex gap-2">
              <Button as={Link} to={`/employees/${id}/edit`} className="btn-brand">
                Update
              </Button>
              <Button variant="outline-danger" onClick={() => setConfirming(true)}>
                Delete
              </Button>
            </div>
          </div>

          <Row>
            <Detail label="First name">{employee.first_name}</Detail>
            <Detail label="Last name">{employee.last_name}</Detail>
            <Detail label="Email">
              <a href={`mailto:${employee.email}`}>{employee.email}</a>
            </Detail>
            <Detail label="Position">{employee.position}</Detail>
            <Detail label="Department">{employee.department}</Detail>
            <Detail label="Salary">{formatSalary(employee.salary)}</Detail>
            <Detail label="Date of joining">{formatDate(employee.date_of_joining)}</Detail>
            <Detail label="Profile picture">{employee.profile_picture ? 'Uploaded' : 'None (placeholder shown)'}</Detail>
            <Detail label="Created">{formatDateTime(employee.created_at)}</Detail>
            <Detail label="Last updated">{formatDateTime(employee.updated_at)}</Detail>
          </Row>
        </Card.Body>
      </Card>

      <ConfirmDeleteModal
        show={confirming}
        name={fullName(employee)}
        deleting={deleting}
        onCancel={() => setConfirming(false)}
        onConfirm={handleDelete}
      />
    </>
  );
}
