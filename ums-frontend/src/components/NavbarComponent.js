import React from 'react';
import { Navbar, Nav, Container, NavDropdown } from 'react-bootstrap';
import { Link } from 'react-router-dom';

const NavbarComponent = () => {
  return (
    <Navbar bg="dark" variant="dark" expand="lg">
      <Container>
        <Navbar.Brand as={Link} to="/">UMS</Navbar.Brand>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto">
            <Nav.Link as={Link} to="/customers">Customers</Nav.Link>
            <Nav.Link as={Link} to="/meters">Meters</Nav.Link>
            <Nav.Link as={Link} to="/meter-readings">Meter Readings</Nav.Link>
            <Nav.Link as={Link} to="/bills">Bills</Nav.Link>
            <Nav.Link as={Link} to="/payments">Payments</Nav.Link>
            
            <NavDropdown title="Tariffs" id="tariff-dropdown">
              <NavDropdown.Item as={Link} to="/tariffs">Tariffs</NavDropdown.Item>
              <NavDropdown.Item as={Link} to="/tariff-slabs">Tariff Slabs</NavDropdown.Item>
            </NavDropdown>

            <Nav.Link as={Link} to="/system-users">Users</Nav.Link>
            <Nav.Link as={Link} to="/reports">Reports</Nav.Link>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default NavbarComponent;
