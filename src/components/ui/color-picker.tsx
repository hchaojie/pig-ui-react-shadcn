import * as React from 'react';
import { cn } from '@/lib/utils';

const PRESET_SWATCHES = ['#2E5CF6', '#10b981', '#8b5cf6', '#f59e0b', '#ef4444', '#06b6d4', '#ec4899', '#171717'];

export interface ColorPickerProps {
  value: string;
  onChange: (hex: string) => void;
  className?: string;
  showSwatches?: boolean;
}

function ColorPicker({ value, onChange, className, showSwatches = true }: ColorPickerProps) {
  const [text, setText] = React.useState(value);

  React.useEffect(() => {
    setText(value);
  }, [value]);

  const handleTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = e.target.value;
    setText(next);
    if (/^#[0-9a-fA-F]{6}$/.test(next)) {
      onChange(next);
    }
  };

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={/^#[0-9a-fA-F]{6}$/.test(value) ? value : '#2E5CF6'}
          onChange={(e) => onChange(e.target.value)}
          className="size-8 cursor-pointer rounded-md border border-input bg-transparent p-0.5"
        />
        <input
          type="text"
          value={text}
          onChange={handleTextChange}
          placeholder="#2E5CF6"
          className="h-8 w-24 rounded-md border border-input bg-background px-2 font-mono text-xs outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40"
        />
      </div>
      {showSwatches && (
        <div className="flex flex-wrap gap-1.5">
          {PRESET_SWATCHES.map((swatch) => (
            <button
              key={swatch}
              type="button"
              onClick={() => onChange(swatch)}
              aria-label={`Color ${swatch}`}
              className={cn(
                'size-5 rounded-full border border-black/10 transition-transform hover:scale-110',
                value.toLowerCase() === swatch.toLowerCase() && 'ring-2 ring-primary ring-offset-2 ring-offset-background'
              )}
              style={{ backgroundColor: swatch }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export { ColorPicker };
