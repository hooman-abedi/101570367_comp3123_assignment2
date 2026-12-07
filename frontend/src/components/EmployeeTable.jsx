import { Table, Button, ButtonGroup } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import Avatar from './Avatar';
import { formatSalary, fullName } from '../utils/format';

export default function EmployeeTable({ employees, onDelete }) {
  return (
    <Table hover responsive="md" className="employee-table bg-white mb-0">
      <thead className="table-light">
        <tr>
          <th scope="col">Photo</th>
          <th scope="col">Name</th>
          <th scope="col">Email</th>
          <th scope="col">Position</th>
          <th scope="col">Department</th>
          <th scope="col">Salary</th>
          <th scope="col" className="text-end">
            Actions
          </th>
        </tr>
      </thead>
      <tbody>
        {employees.map((emp) => (
          <tr key={emp.employee_id}>
            <td data-label="Photo">
              <Avatar employee={emp} size={44} />
            </td>
            <td data-label="Name" className="fw-semibold">
              {fullName(emp)}
            </td>
            <td data-label="Email" className="text-break">
              {emp.email}
            </td>
            <td data-label="Position">{emp.position}</td>
            <td data-label="Department">{emp.department}</td>
            <td data-label="Salary">{formatSalary(emp.salary)}</td>
            <td data-label="Actions" className="text-end">
              <ButtonGroup size="sm" aria-label={`Actions for ${fullName(emp)}`}>
                <Button as={Link} to={`/employees/${emp.employee_id}`} variant="outline-primary">
                  View
                </Button>
                <Button as={Link} to={`/employees/${emp.employee_id}/edit`} variant="outline-secondary">
                  Update
                </Button>
                <Button variant="outline-danger" onClick={() => onDelete(emp)}>
                  Delete
                </Button>
              </ButtonGroup>
            </td>
          </tr>
        ))}
      </tbody>
    </Table>
  );
}
