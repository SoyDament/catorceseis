import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Layouts
import InvitationLayout from './layouts/InvitationLayout';
import PartyLayout from './layouts/PartyLayout';
import AdminLayout from './layouts/AdminLayout';

// Pages
import Landing from './pages/Landing';
import Invitation from './pages/Invitation';
import PartyHub from './pages/PartyHub';
import AdminDashboard from './pages/AdminDashboard';
import Login from './pages/Login';

// Components
import GuestAuthMiddleware from './components/hub/GuestAuthMiddleware';

const App = () => {
  return (
    <Routes>
      {/* Landing Page */}
      <Route path="/" element={<Landing />} />

      {/* Invitation Flow (Fine Art) */}
      <Route element={<InvitationLayout />}>
        <Route path="/boda" element={<Invitation />} />
      </Route>

      {/* Party Hub Flow (Night Event) */}
      <Route element={<PartyLayout />}>
        <Route path="/fiesta" element={
          <GuestAuthMiddleware>
            <PartyHub />
          </GuestAuthMiddleware>
        } />
      </Route>

      {/* Admin Flow */}
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="login" element={<Login />} />
        <Route path="dashboard" element={<AdminDashboard />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default App;
