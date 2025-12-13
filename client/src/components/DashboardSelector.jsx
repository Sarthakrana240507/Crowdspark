import React from 'react';
import OwnerDashboard from './OwnerDashboard';
import AdminDashboard from './AdminDashboard';
import BackerDashboard from './BackerDashboard';

const DashboardSelector = ({ user }) => {
  if (!user) return <p>Loading...</p>;

  switch (user.role) {
    case 'admin':
      return <AdminDashboard />;
    case 'owner':
      return <OwnerDashboard />;
    case 'backer':
    default:
      return <BackerDashboard />;
  }
};

export default DashboardSelector;
