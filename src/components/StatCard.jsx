import React from 'react';

export default function StatCard({ title, value, subtext, icon: Icon, trend }) {
  return (
    <div className="glass-card flex flex-col justify-between h-full animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-secondary text-sm font-medium">{title}</h4>
        {Icon && <div className="text-accent-primary opacity-80"><Icon size={20} /></div>}
      </div>
      <div>
        <div className="text-3xl font-bold text-primary mb-1">{value}</div>
        <div className="flex items-center text-sm">
          {trend !== undefined && (
            <span className={`mr-2 font-medium ${trend >= 0 ? 'text-accent-success' : 'text-accent-danger'}`}>
              {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}%
            </span>
          )}
          <span className="text-muted">{subtext}</span>
        </div>
      </div>
    </div>
  );
}
