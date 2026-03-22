import React, { InputHTMLAttributes, forwardRef } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
  dark?: boolean;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, icon, dark, className = '', id, ...props }, ref) => {
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

    const inputClasses = `
      block w-full transition-all rounded-2xl p-4
      bg-gray-100/50 dark:bg-white/5 
      border-2 border-transparent focus:border-amber-500/50 dark:focus:border-orange-500/50
      text-gray-900 dark:text-white 
      placeholder:text-gray-400 dark:placeholder:text-white/20
      outline-none
      ${icon ? 'pl-12' : ''}
      ${error ? 'border-red-500' : ''}
      ${className}
    `;

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="block mb-2 text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 dark:text-white/40"
          >
            {label}
          </label>
        )}
        <div className="relative group">
          {icon && (
            <div className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none text-amber-500 dark:text-orange-500 group-focus-within:scale-110 transition-transform">
              {icon}
            </div>
          )}
          <input
            id={inputId}
            ref={ref}
            className={inputClasses}
            {...props}
          />
        </div>
        {error && <p className="mt-1 text-[10px] font-bold uppercase tracking-widest text-red-600 dark:text-red-400">{error}</p>}
      </div>
    );
  }
);

Input.displayName = 'Input';

export default Input;
