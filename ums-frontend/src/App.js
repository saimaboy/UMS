import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import AppRoutes from './routes';
import 'bootstrap/dist/css/bootstrap.min.css';
import NavbarComponent from './components/NavbarComponent';

function App() {
  return (
    <BrowserRouter>
      <NavbarComponent />
      <div className="container mt-4">
        <AppRoutes />
      </div>
    </BrowserRouter>
  );
}

export default App;
