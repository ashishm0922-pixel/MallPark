// Login.jsx
// Username/password login form for mall staff.

import { useState } from 'react';
import { Form, Button, Alert, Card } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { FaUser, FaLock } from 'react-icons/fa';
import { MdLocalParking } from 'react-icons/md';
import { loginUser } from '../Utils/auth';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    const user = loginUser(username.trim(), password);
    if (user) {
      navigate('/dashboard');
    } else {
      setError('Invalid username or password. Please try again.');
    }
  };

  return (
    <Card className="login-card shadow-lg border-0">
      <Card.Body className="p-4 p-md-5">
        <div className="text-center mb-4">
          <MdLocalParking size={48} className="text-primary" />
          <h3 className="fw-bold mt-2 mb-0">MallPark</h3>
          <p className="text-muted small mb-0">Smart Mall Parking Management</p>
        </div>

        {error && <Alert variant="danger">{error}</Alert>}

        <Form onSubmit={handleSubmit}>
          <Form.Group className="mb-3">
            <Form.Label>
              <FaUser className="me-1" /> Username
            </Form.Label>
            <Form.Control
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter username"
              required
              autoFocus
            />
          </Form.Group>
          <Form.Group className="mb-4">
            <Form.Label>
              <FaLock className="me-1" /> Password
            </Form.Label>
            <Form.Control
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              required
            />
          </Form.Group>
          <Button type="submit" variant="primary" className="w-100 fw-semibold py-2">
            Login
          </Button>
        </Form>

        <div className="mt-4 small text-muted border-top pt-3">
          <div>
            <strong>Demo Admin:</strong> admin / admin123
          </div>
          <div>
            <strong>Demo Staff:</strong> staff / staff123
          </div>
        </div>
      </Card.Body>
    </Card>
  );
}
