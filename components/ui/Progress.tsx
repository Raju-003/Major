import React from 'react';

interface ProgressProps {
  value: number;
  className?: string;
}

const Progress: React.FC<ProgressProps> = ({ value, className }) => {
  const clampedValue = Math.min(Math.max(value, 0), 100);

  return (
    <div className={`w-full bg-gray-700 rounded-full h-3 ${className}`}>
      <div
        className="bg-primary h-3 rounded-full transition-all duration-500"
        style={{ width: `${clampedValue}%` }}
        aria-valuenow={clampedValue}
        aria-valuemin={0}
        aria-valuemax={100}
        role="progressbar"
      ></div>
    </div>
  );
};

export default Progress;
