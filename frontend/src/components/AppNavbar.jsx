import { Navbar, Nav, Container, Button } from 'react-bootstrap';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function AppNavbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const notify = useToast();

  const handleLogout = () => {
    logout();
    notify('You have been logged out.', 'secondary');
  };

  return (
    <Navbar expand="md" variant="dark" className="app-navbar" collapseOnSelect>
      <Container>
        <Navbar.Brand as={Link} to={isAuthenticated ? '/employees' : '/login'} className="d-flex align-items-center">
          <span className="navbar-brand-mark" aria-hidden="true">E</span>
          Employee Management
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="main-nav" />
        <Navbar.Collapse id="main-nav">
          {isAuthenticated ? (
            <>
              <Nav className="me-auto">
                <Nav.Link as={NavLink} to="/employees" end>
                  Employees
                </Nav.Link>
                <Nav.Link as={NavLink} to="/employees/add">
                  Add Employee
                </Nav.Link>
              </Nav>
              <Nav className="align-items-md-center gap-2">
                <Navbar.Text className="text-white-50">
                  Signed in as <span className="text-white fw-semibold">{user?.username || 'user'}</span>
                </Navbar.Text>
                <Button variant="outline-light" size="sm" onClick={handleLogout}>
                  Logout
                </Button>
              </Nav>
            </>
          ) : (
            <Nav className="ms-auto">
              <Nav.Link as={NavLink} to="/login">
                Login
              </Nav.Link>
              <Nav.Link as={NavLink} to="/signup">
                Sign up
              </Nav.Link>
            </Nav>
          )}
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}
