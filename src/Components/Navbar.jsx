// Navbar.jsx
// Top navigation bar shown on every protected page: logo, page links,
// vehicle search, dark mode toggle, logged-in user info and logout.

import { useState } from 'react';
import { Navbar as BsNavbar, Container, Form, Button, Badge, Nav } from 'react-bootstrap';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { MdLocalParking } from 'react-icons/md';
import { FaSearch, FaSignOutAlt, FaMoon, FaSun } from 'react-icons/fa';
import { getCurrentUser, logoutUser } from '../Utils/auth';
import useDarkMode from '../Utils/useDarkMode';

export default function Navbar() {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const user = getCurrentUser();
  const [dark, setDark] = useDarkMode();

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/parking?search=${encodeURIComponent(query.trim())}`);
    }
  };

  const handleLogout = () => {
    logoutUser();
    navigate('/');
  };

  return (
    <BsNavbar
      bg={dark ? 'dark' : 'white'}
      variant={dark ? 'dark' : 'light'}
      expand="lg"
      className="shadow-sm px-3 mallpark-navbar"
      sticky="top"
    >
      <Container fluid>
        <BsNavbar.Brand as={Link} to="/dashboard" className="d-flex align-items-center fw-bold">
          <MdLocalParking size={28} className="me-2 text-primary" /> MallPark
        </BsNavbar.Brand>
        <BsNavbar.Toggle aria-controls="main-navbar" />
        <BsNavbar.Collapse id="main-navbar">
          <Nav className="me-auto">
            <Nav.Link as={Link} to="/dashboard" active={location.pathname === '/dashboard'}>
              Dashboard
            </Nav.Link>
            <Nav.Link as={Link} to="/parking" active={location.pathname === '/parking'}>
              Parking
            </Nav.Link>
            <Nav.Link as={Link} to="/reports" active={location.pathname === '/reports'}>
              Reports
            </Nav.Link>
          </Nav>

          <Form className="d-flex me-3 mt-2 mt-lg-0" onSubmit={handleSearch}>
            <Form.Control
              type="search"
              placeholder="Search vehicle number or phone..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="me-2"
              style={{ minWidth: 240 }}
            />
            <Button variant="outline-primary" type="submit">
              <FaSearch />
            </Button>
          </Form>

          <Button
            variant="link"
            className="me-2 p-2"
            onClick={() => setDark(!dark)}
            title="Toggle dark mode"
          >
            {dark ? <FaSun color="#ffc107" /> : <FaMoon />}
          </Button>

          <div className="d-flex align-items-center">
            <div className="me-3 text-end">
              <div className="fw-semibold">{user?.name || user?.username}</div>
              <Badge bg={user?.role === 'Admin' ? 'danger' : 'info'}>{user?.role}</Badge>
            </div>
            <Button variant="outline-danger" onClick={handleLogout}>
              <FaSignOutAlt className="me-1" /> Logout
            </Button>
          </div>
        </BsNavbar.Collapse>
      </Container>
    </BsNavbar>
  );
}
