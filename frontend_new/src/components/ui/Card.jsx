import React from 'react';

const Card = ({ children, className = '', noPadding = false, title, action }) => {
    return (
        <div className={`bg-white rounded-2xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow duration-200 overflow-hidden ${className}`}>
            {title && (
                <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
                    <h3 className="font-semibold text-slate-800 text-lg">{title}</h3>
                    {action && <div>{action}</div>}
                </div>
            )}
            <div className={noPadding ? '' : 'p-6'}>
                {children}
            </div>
        </div>
    );
};

export default Card;
