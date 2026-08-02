// LoginPage.jsx
// Full-screen wrapper page around the Login component.

import { Container, Row, Col } from 'react-bootstrap';
import Login from '../Components/Login';

export default function LoginPage() {
  return (
    <div className="login-page d-flex align-items-center justify-content-center">
      <Container>
        <Row className="justify-content-center">
          <Col xs={11} sm={8} md={6} lg={4}>
            <Login />
          </Col>
        </Row>
      </Container>
    </div>
  );
}
