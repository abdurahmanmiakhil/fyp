import React, { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import Navbar from './Navbar';

const Layout = ({ children }) => {
    // Persistent sidebar state from localStorage
    const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(() => {
        const saved = localStorage.getItem('sidebarCollapsed');
        return saved === 'true';
    });

    const toggleSidebar = () => {
        const newState = !isSidebarCollapsed;
        setIsSidebarCollapsed(newState);
        localStorage.setItem('sidebarCollapsed', String(newState));
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        window.location.href = '/login';
    };

    return (
        <div className="min-h-screen bg-slate-50 font-sans">
            <Sidebar
                isCollapsed={isSidebarCollapsed}
                toggleSidebar={toggleSidebar}
                onLogout={handleLogout}
            />

            <Navbar isSidebarCollapsed={isSidebarCollapsed} />

            <main
                className={`
                    pt-24 px-8 pb-8 transition-all duration-300 min-h-screen
                    ${isSidebarCollapsed ? 'ml-20' : 'ml-64'}
                `}
            >
                <div className="max-w-7xl mx-auto animate-fadeIn">
                    {children}
                </div>
            </main>
        </div>
    );
};

export default Layout;
