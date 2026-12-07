import { Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NotFound() {
  const { isAuthenticated } = useAuth();
  return (
    <div className="text-center py-5">
      <p className="display-4 fw-bold text-secondary mb-0">404</p>
      <h1 className="h3">Page not found</h1>
      <p className="text-muted">The page you are looking for doesn't exist or was moved.</p>
      <Button as={Link} to={isAuthenticated ? '/employees' : '/login'} className="btn-brand">
        {isAuthenticated ? 'Go to employees' : 'Go to login'}
      </Button>
    </div>
  );
}
