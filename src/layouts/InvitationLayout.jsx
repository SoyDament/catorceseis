import React from 'react';
import { Outlet } from 'react-router-dom';

const InvitationLayout = () => {
    return (
        <div className="min-h-screen bg-invitation-bg text-invitation-text font-serif selection:bg-invitation-gold selection:text-white">
            <main className="w-full max-w-md mx-auto min-h-screen relative overflow-hidden shadow-2xl bg-white/50 backdrop-blur-sm">
                <Outlet />
            </main>
        </div>
    );
};

export default InvitationLayout;
