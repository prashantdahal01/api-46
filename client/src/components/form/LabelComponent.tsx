import React from "react";

interface LabelComponentProps {
    htmlFor: string;
    value: string;
    className?: string;
    required?: boolean;
}

const LabelComponent: React.FC<LabelComponentProps> = ({ 
    htmlFor, 
    value, 
    className = "", 
    required = false 
}) => (
    <label 
        htmlFor={htmlFor} 
        className={`block text-sm font-medium text-gray-700 mb-2 ${className}`}
    >
        {value}
        {required && <span className="text-red-500 ml-1">*</span>}
    </label>
);

export default LabelComponent;