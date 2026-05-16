import React from 'react';

interface SettingSectionProps {
  label: string;
  htmlFor?: string;
  children: React.ReactNode;
  style?: React.CSSProperties;
}

export const SettingSection: React.FC<SettingSectionProps> = ({ label, htmlFor, children, style }) => (
  <section style={{ marginBottom: '16px', ...style }}>
    <label 
      htmlFor={htmlFor} 
      style={{ fontSize: '12px', fontWeight: 'bold', display: 'block', marginBottom: '6px' }}
    >
      {label}
    </label>
    {children}
  </section>
);

interface SegmentedControlProps<T extends string> {
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
  capitalize?: boolean;
}

export const SegmentedControl = <T extends string>({ 
  options, 
  value, 
  onChange, 
  capitalize 
}: SegmentedControlProps<T>) => (
  <div style={{ 
    display: 'flex', 
    background: 'rgba(0,0,0,0.05)', 
    padding: '4px', 
    borderRadius: '8px',
    gap: '4px'
  }}>
    {options.map((opt) => (
      <button
        key={opt}
        onClick={() => onChange(opt)}
        style={{
          flex: 1,
          padding: '6px 0',
          border: 'none',
          borderRadius: '6px',
          fontSize: opt.length > 8 ? '11px' : '12px',
          cursor: 'pointer',
          transition: 'all 0.2s ease',
          backgroundColor: value === opt ? 'var(--bg-color)' : 'transparent',
          color: 'var(--text-color)',
          fontWeight: value === opt ? 'bold' : 'normal',
          boxShadow: value === opt ? '0 2px 4px rgba(0,0,0,0.1)' : 'none',
          textTransform: capitalize ? 'capitalize' : 'none'
        }}
      >
        {opt === 'mymemory' ? 'MyMemory' : opt === 'openai' ? 'OpenAI' : opt}
      </button>
    ))}
  </div>
);