import React from 'react';
import { NavLink } from 'react-router-dom';
import {
    Activity,
    LayoutDashboard,
    FilePlus,
    Settings,
    LogOut,
    ChevronLeft,
    ChevronRight,
    Server,
    Shield,
    Users,
    Network
} from 'lucide-react';

const Sidebar = ({ isCollapsed, toggleSidebar, onLogout }) => {
    const navItems = [
        { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { path: '/submit-case', label: 'Submit Case', icon: FilePlus },
        { path: '/users', label: 'User Management', icon: Users },
        { path: '/topology', label: 'Network Topology', icon: Network },
        { path: '/fl-admin', label: 'FL Monitor', icon: Server },
        { path: '/announcements', label: 'Announcements', icon: Shield },
        // { path: '/settings', label: 'Settings', icon: Settings }, // Placeholder for now
    ];

    return (
        <aside
            className={`
                fixed left-0 top-0 h-full bg-slate-900 text-slate-300 transition-all duration-300 z-50
                flex flex-col border-r border-slate-800
                ${isCollapsed ? 'w-20' : 'w-64'}
            `}
        >
            {/* Header */}
            <div className="h-16 flex items-center justify-between px-4 border-b border-slate-800">
                {!isCollapsed && (
                    <div className="flex items-center space-x-2">
                        <div className="bg-medical-600 p-1.5 rounded-lg">
                            <Activity className="h-5 w-5 text-white" />
                        </div>
                        <span className="font-bold text-white tracking-wide">MED<span className="text-medical-400">VISION</span></span>
                    </div>
                )}
                {isCollapsed && (
                    <div className="w-full flex justify-center">
                        <Activity className="h-8 w-8 text-medical-500" />
                    </div>
                )}

                <button
                    onClick={toggleSidebar}
                    className={`p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 transition-colors ${isCollapsed ? 'hidden' : 'block'}`}
                >
                    <ChevronLeft className="h-5 w-5" />
                </button>
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-3 py-6 space-y-1">
                {navItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) => `
                            flex items-center px-3 py-3 rounded-lg transition-all duration-200 group
                            ${isActive
                                ? 'bg-medical-600 text-white shadow-md shadow-medical-900/20'
                                : 'hover:bg-slate-800 hover:text-white'
                            }
                            ${isCollapsed ? 'justify-center' : ''}
                        `}
                    >
                        <item.icon className={`h-5 w-5 ${isCollapsed ? '' : 'mr-3'} flex-shrink-0`} />
                        {!isCollapsed && <span className="font-medium">{item.label}</span>}

                        {/* Tooltip for collapsed mode */}
                        {isCollapsed && (
                            <div className="absolute left-16 bg-slate-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50 border border-slate-700 whitespace-nowrap">
                                {item.label}
                            </div>
                        )}
                    </NavLink>
                ))}
            </nav>

            {/* Footer / Logout */}
            <div className="p-4 border-t border-slate-800">
                <button
                    onClick={onLogout}
                    className={`
                        w-full flex items-center px-3 py-3 rounded-lg text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 transition-colors group
                        ${isCollapsed ? 'justify-center' : ''}
                    `}
                >
                    <LogOut className={`h-5 w-5 ${isCollapsed ? '' : 'mr-3'}`} />
                    {!isCollapsed && <span className="font-medium">Logout</span>}

                    {isCollapsed && (
                        <div className="absolute left-16 bg-slate-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50 border border-slate-700">
                            Logout
                        </div>
                    )}
                </button>

                {!isCollapsed && (
                    <div className="mt-4 flex items-center justify-center space-x-2 text-xs text-slate-600">
                        <Shield className="h-3 w-3" />
                        <span>HIPAA Compliant</span>
                    </div>
                )}
            </div>

            {/* Collapse Button (Mobile/Tablet replacement if needed, but handled in header for desktop) */}
            {isCollapsed && (
                <button
                    onClick={toggleSidebar}
                    className="absolute -right-3 top-20 bg-slate-800 border border-slate-700 text-slate-400 p-1 rounded-full shadow-lg hover:text-white"
                >
                    <ChevronRight className="h-3 w-3" />
                </button>
            )}
        </aside>
    );
};

export default Sidebar;
