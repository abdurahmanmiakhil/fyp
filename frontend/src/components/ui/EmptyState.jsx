import React from 'react';

const EmptyState = ({ icon: Icon, title, description, action }) => {
    return (
        <div className="flex flex-col items-center justify-center py-12 px-4 text-center border-2 border-dashed border-slate-200 rounded-xl bg-slate-50/50">
            {Icon && (
                <div className="p-3 bg-slate-100 rounded-full mb-4">
                    <Icon className="h-8 w-8 text-slate-400" />
                </div>
            )}
            <h3 className="text-lg font-medium text-slate-900 mb-1">{title}</h3>
            {description && <p className="text-sm text-slate-500 max-w-sm mb-6">{description}</p>}
            {action && <div>{action}</div>}
        </div>
    );
};

export default EmptyState;
