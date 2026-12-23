import * as React from 'react';
import { UploadCloud, X, FileText } from 'lucide-react';
import { useDropzone, type Accept } from 'react-dropzone';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface FileUploaderProps {
  value?: File[];
  onChange?: (files: File[]) => void;
  accept?: Accept;
  maxFiles?: number;
  maxSize?: number;
  disabled?: boolean;
  className?: string;
}

function FileUploader({
  value = [],
  onChange,
  accept,
  maxFiles = 5,
  maxSize = 10 * 1024 * 1024,
  disabled = false,
  className,
}: FileUploaderProps) {
  const onDrop = React.useCallback(
    (acceptedFiles: File[]) => {
      const merged = [...value, ...acceptedFiles].slice(0, maxFiles);
      onChange?.(merged);
    },
    [value, maxFiles, onChange]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept,
    maxFiles,
    maxSize,
    disabled,
  });

  const handleRemove = (index: number) => {
    onChange?.(value.filter((_, idx) => idx !== index));
  };

  return (
    <div className={cn('flex flex-col gap-3', className)}>
      <div
        {...getRootProps()}
        className={cn(
          'flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border bg-muted/20 px-4 py-6 text-center transition-colors hover:border-primary/50 hover:bg-muted/40',
          isDragActive && 'border-primary bg-primary/5',
          disabled && 'pointer-events-none opacity-50'
        )}
      >
        <input {...getInputProps()} />
        <UploadCloud className="size-8 text-muted-foreground" />
        <div className="text-sm font-medium">
          {isDragActive ? '松开以上传文件' : '拖拽文件到此处，或点击选择文件'}
        </div>
        <div className="text-xs text-muted-foreground">
          最多 {maxFiles} 个文件，单文件不超过 {Math.round(maxSize / 1024 / 1024)} MB
        </div>
      </div>

      {value.length > 0 && (
        <ul className="space-y-1.5">
          {value.map((file, index) => (
            <li
              key={`${file.name}-${index}`}
              className="flex items-center justify-between gap-2 rounded-lg border border-border bg-card px-3 py-2 text-xs"
            >
              <div className="flex min-w-0 items-center gap-2">
                <FileText className="size-4 shrink-0 text-primary" />
                <span className="truncate font-medium">{file.name}</span>
                <span className="shrink-0 text-muted-foreground">
                  {(file.size / 1024).toFixed(1)} KB
                </span>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                onClick={() => handleRemove(index)}
                aria-label="Remove file"
              >
                <X className="size-3.5" />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export { FileUploader };
