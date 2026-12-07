import { useCallback, useEffect, useState } from 'react';
import { Card, Row, Col, Form, Button, Spinner, Alert, InputGroup, Badge } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import EmployeeTable from '../components/EmployeeTable';
import ConfirmDeleteModal from '../components/ConfirmDeleteModal';
import { getEmployees, searchEmployees, deleteEmployee } from '../api/employees';
import { getErrorMessage } from '../utils/errors';
import { fullName } from '../utils/format';
import useDebounce from '../hooks/useDebounce';
import { useToast } from '../context/ToastContext';

export default function EmployeeList() {
  const notify = useToast();
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  // Search inputs (debounced so the API isn't called on every keystroke)
  const [department, setDepartment] = useState('');
  const [position, setPosition] = useState('');
  const debDepartment = useDebounce(department.trim(), 400);
  const debPosition = useDebounce(position.trim(), 400);
  const searching = Boolean(debDepartment || debPosition);

  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Loads either the full list or backend search results
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    const request = searching
      ? searchEmployees({ department: debDepartment, position: debPosition }, controller.signal)
      : getEmployees(controller.signal);

    request
      .then((data) => setEmployees(Array.isArray(data) ? data : []))
      .catch((err) => {
        const msg = getErrorMessage(err);
        if (msg) setError(msg);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [debDepartment, debPosition, searching, reloadKey]);

  const clearSearch = () => {
    setDepartment('');
    setPosition('');
  };

  const reload = useCallback(() => setReloadKey((k) => k + 1), []);

  const confirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await deleteEmployee(toDelete.employee_id);
      setEmployees((list) => list.filter((e) => e.employee_id !== toDelete.employee_id));
      notify(`${fullName(toDelete)} was deleted.`);
      setToDelete(null);
    } catch (err) {
      notify(getErrorMessage(err), 'danger');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div>
          <h1 className="h3 mb-0">Employees</h1>
          <p className="text-muted mb-0">
            {searching ? 'Search results' : 'All of your employees'}{' '}
            {!loading && !error && (
              <Badge bg="secondary" pill>
                {employees.length}
              </Badge>
            )}
          </p>
        </div>
        <Button as={Link} to="/employees/add" className="btn-brand">
          + Add Employee
        </Button>
      </div>

      <Card className="page-card mb-3">
        <Card.Body>
          <Form onSubmit={(e) => e.preventDefault()} role="search" aria-label="Search employees">
            <Row className="g-2 align-items-end">
              <Col md={5}>
                <Form.Group controlId="search-department">
                  <Form.Label className="small fw-semibold mb-1">Department</Form.Label>
                  <InputGroup>
                    <Form.Control
                      placeholder="e.g. Engineering"
                      value={department}
                      maxLength={50}
                      onChange={(e) => setDepartment(e.target.value)}
                    />
                  </InputGroup>
                </Form.Group>
              </Col>
              <Col md={5}>
                <Form.Group controlId="search-position">
                  <Form.Label className="small fw-semibold mb-1">Position</Form.Label>
                  <Form.Control
                    placeholder="e.g. Developer"
                    value={position}
                    maxLength={50}
                    onChange={(e) => setPosition(e.target.value)}
                  />
                </Form.Group>
              </Col>
              <Col md={2} className="d-grid">
                <Button variant="outline-secondary" onClick={clearSearch} disabled={!department && !position}>
                  Clear search
                </Button>
              </Col>
            </Row>
          </Form>
        </Card.Body>
      </Card>

      <Card className="page-card">
        <Card.Body className="p-0 p-md-2">
          {loading ? (
            <div className="text-center py-5" role="status">
              <Spinner animation="border" className="mb-2" />
              <div className="text-muted">Loading employees…</div>
            </div>
          ) : error ? (
            <Alert variant="danger" className="m-3 d-flex justify-content-between align-items-center" role="alert">
              <span>{error}</span>
              <Button size="sm" variant="outline-danger" onClick={reload}>
                Retry
              </Button>
            </Alert>
          ) : employees.length === 0 ? (
            <div className="text-center py-5 px-3">
              {searching ? (
                <>
                  <h2 className="h5">No employees match your search</h2>
                  <p className="text-muted">Try a different department or position.</p>
                  <Button variant="outline-secondary" onClick={clearSearch}>
                    Clear search
                  </Button>
                </>
              ) : (
                <>
                  <h2 className="h5">No employees yet</h2>
                  <p className="text-muted">Add your first employee to get started.</p>
                  <Button as={Link} to="/employees/add" className="btn-brand">
                    + Add Employee
                  </Button>
                </>
              )}
            </div>
          ) : (
            <EmployeeTable employees={employees} onDelete={setToDelete} />
          )}
        </Card.Body>
      </Card>

      <ConfirmDeleteModal
        show={Boolean(toDelete)}
        name={toDelete ? fullName(toDelete) : ''}
        deleting={deleting}
        onCancel={() => setToDelete(null)}
        onConfirm={confirmDelete}
      />
    </>
  );
}
