import React from 'react';
import { Navigate } from 'react-router-dom';

const AdminRoute = ({ children }) => {
    // Cek apakah role dari localStorage adalah admin
    const userRole = localStorage.getItem('role');
    
    if (userRole !== 'admin') {
        // Jika bukan admin, redirect ke home
        return <Navigate to="/home" replace />;
    }

    return children;
};

export default AdminRoute;
