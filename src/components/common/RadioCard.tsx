import React from 'react';
import { CheckCircle2 } from 'lucide-react';

export interface RadioCardProps {
  id: string;
  name: string;
  value: string;
  checked: boolean;
  onChange: (value: string) => void;
  title: string;
  description?: string;
  icon?: React.ReactNode;
  badge?: string;
}

export const RadioCard: React.FC<RadioCardProps> = ({
  id,
  name,
  value,
  checked,
  onChange,
  title,
  description,
  icon,
  badge,
}) => {
  return (
    <label
      htmlFor={id}
      onClick={() => onChange(value)}
      className={`relative flex items-start p-5 rounded-2xl border-2 cursor-pointer transition-all duration-200 select-none ${
        checked
          ? 'border-brand-600 bg-brand-50/40 shadow-sm'
          : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50'
      }`}
    >
      <input
        type="radio"
        id={id}
        name={name}
        value={value}
        checked={checked}
        onChange={() => onChange(value)}
        className="sr-only"
      />
      <div className="flex items-start gap-4 w-full">
        {icon && (
          <div
            className={`p-3 rounded-xl transition-colors shrink-0 ${
              checked
                ? 'bg-brand-600 text-white'
                : 'bg-slate-100 text-slate-600'
            }`}
          >
            {icon}
          </div>
        )}
        <div className="flex-1 pr-6">
          <div className="flex items-center gap-2">
            <h4
              className={`text-base font-semibold transition-colors ${
                checked ? 'text-brand-900' : 'text-slate-900'
              }`}
            >
              {title}
            </h4>
            {badge && (
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-brand-100 text-brand-700">
                {badge}
              </span>
            )}
          </div>
          {description && (
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              {description}
            </p>
          )}
        </div>
      </div>
      <div className="absolute top-5 right-5">
        <div
          className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
            checked
              ? 'border-brand-600 bg-brand-600 text-white'
              : 'border-slate-300 bg-white'
          }`}
        >
          {checked && <CheckCircle2 className="w-4 h-4 stroke-[3]" />}
        </div>
      </div>
    </label>
  );
};

export default RadioCard;
