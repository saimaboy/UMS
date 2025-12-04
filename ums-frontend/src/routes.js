import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Customers from './pages/Customers';
import Meters from './pages/Meters';
import MeterReadings from './pages/MeterReadings';
import Bills from './pages/Bills';
import Payments from './pages/Payments';
import Tariffs from './pages/Tariffs';
import TariffSlabs from './pages/TariffSlabs';
import SystemUsers from './pages/SystemUsers';
import Reports from './pages/Reports';

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/customers" element={<Customers />} />
      <Route path="/meters" element={<Meters />} />
      <Route path="/meter-readings" element={<MeterReadings />} />
      <Route path="/bills" element={<Bills />} />
      <Route path="/payments" element={<Payments />} />
      <Route path="/tariffs" element={<Tariffs />} />
      <Route path="/tariff-slabs" element={<TariffSlabs />} />
      <Route path="/system-users" element={<SystemUsers />} />
      <Route path="/reports" element={<Reports />} />
    </Routes>
  );
};

export default AppRoutes;
