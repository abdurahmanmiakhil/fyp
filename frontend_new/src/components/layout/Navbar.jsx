import React from 'react';
import { Bell, Search, User } from 'lucide-react';

const Navbar = ({ isSidebarCollapsed }) => {
    return (
        <header
            className={`
                h-16 bg-white border-b border-slate-200 fixed top-0 right-0 z-40 transition-all duration-300
                flex items-center justify-between px-6 shadow-sm
                ${isSidebarCollapsed ? 'left-20' : 'left-64'}
            `}
        >
            {/* Left: Search or Breadcrumbs (Placeholder) */}
            <div className="flex items-center w-96">
                <div className="relative w-full">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Search className="h-4 w-4 text-slate-400" />
                    </div>
                    <input
                        type="text"
                        placeholder="Search patients, cases, or reports..."
                        className="block w-full pl-10 pr-3 py-2 border border-slate-200 rounded-lg leading-5 bg-slate-50 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-1 focus:ring-medical-500 focus:border-medical-500 sm:text-sm transition-colors"
                    />
                </div>
            </div>

            {/* Right: Actions & Profile */}
            <div className="flex items-center space-x-4">
                {/* Notifications */}
                <button className="relative p-2 text-slate-400 hover:text-slate-600 transition-colors">
                    <Bell className="h-5 w-5" />
                    <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-rose-500 border-2 border-white"></span>
                </button>

                <div className="h-6 w-px bg-slate-200 mx-2"></div>

                {/* Profile Dropdown Trigger */}
                <div className="flex items-center space-x-3 cursor-pointer group">
                    <div className="text-right hidden md:block">
                        <p className="text-sm font-semibold text-slate-800 group-hover:text-medical-700 transition-colors">Dr. Sarah Connor</p>
                        <p className="text-xs text-slate-500">Chief of Urology</p>
                    </div>
                    <div className="h-9 w-9 bg-medical-100 rounded-full flex items-center justify-center border border-medical-200 text-medical-700 font-bold group-hover:bg-medical-200 transition-colors">
                        SC
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Navbar;
