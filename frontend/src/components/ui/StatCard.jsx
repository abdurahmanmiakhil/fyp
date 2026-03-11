import React from 'react';
import Card from './Card';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

const StatCard = ({ title, value, icon: Icon, trend, trendValue, trendLabel }) => {
    const isPositive = trend === 'up';
    const isNeutral = trend === 'neutral';

    return (
        <Card noPadding className="p-6">
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-sm font-medium text-slate-500 mb-1">{title}</p>
                    <h4 className="text-2xl font-bold text-slate-900">{value}</h4>
                </div>
                {Icon && (
                    <div className="p-2 bg-indigo-50 rounded-lg">
                        <Icon className="h-5 w-5 text-indigo-600" />
                    </div>
                )}
            </div>

            {(trendValue || trendLabel) && (
                <div className="mt-4 flex items-center text-sm">
                    {trendValue && (
                        <span className={`inline-flex items-center font-medium ${isPositive ? 'text-green-600' : isNeutral ? 'text-slate-600' : 'text-red-600'}`}>
                            {isPositive ? <ArrowUpRight className="h-4 w-4 mr-1" /> : <ArrowDownRight className="h-4 w-4 mr-1" />}
                            {trendValue}
                        </span>
                    )}
                    {trendLabel && <span className="text-slate-500 ml-2">{trendLabel}</span>}
                </div>
            )}
        </Card>
    );
};

export default StatCard;
