import React from 'react';
import { Outlet } from 'react-router-dom';

const AdminLayout = () => {
    return (
        <div className="min-h-screen bg-gray-100 text-gray-900 font-sans">
            <nav className="bg-white shadow-sm p-4">
                <div className="max-w-7xl mx-auto flex justify-between items-center">
                    <h1 className="text-xl font-bold text-gray-800">Catorce Seis - Admin</h1>
                </div>
            </nav>
            <main className="max-w-7xl mx-auto p-4">
                <Outlet />
            </main>
        </div>
    );
};

export default AdminLayout;
