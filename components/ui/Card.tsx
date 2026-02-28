import React from 'react';

interface CardProps {
  title: string;
  className?: string;
  children: React.ReactNode;
  icon?: React.ReactElement;
}

const Card: React.FC<CardProps> = ({ title, className, children, icon }) => {
  return (
    <div className={`bg-white border border-gray-200 rounded-lg p-6 shadow-sm ${className}`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
        {/* FIX: Cast icon to React.ReactElement<any> to resolve TypeScript error with cloneElement. */}
        {icon && <div className="text-primary">{React.cloneElement(icon as React.ReactElement<any>, { className: "h-6 w-6" })}</div>}
      </div>
      <div>{children}</div>
    </div>
  );
};

export default Card;