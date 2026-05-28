'use client';

import { useCallback, useState } from 'react';
import { Upload, File as FileIcon, X } from 'lucide-react';
import { cn } from '@/lib/cn';

export function UploadZone({
  file,
  onChange,
  accept = '.pdf,.doc,.docx',
  hint = 'PDF / DOC / DOCX, maksimum 20 MB',
}: {
  file: File | null;
  onChange: (file: File | null) => void;
  accept?: string;
  hint?: string;
}) {
  const [dragging, setDragging] = useState(false);

  const onDrop = useCallback(
    (e: React.DragEvent<HTMLLabelElement>) => {
      e.preventDefault();
      setDragging(false);
      const dropped = e.dataTransfer.files?.[0];
      if (dropped) onChange(dropped);
    },
    [onChange],
  );

  return (
    <label
      htmlFor="bimbingan-file"
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
      className={cn(
        'flex flex-col items-center justify-center w-full min-h-[140px] border-2 border-dashed rounded-2xl cursor-pointer transition-all p-6',
        dragging
          ? 'border-indigo-500 bg-indigo-50'
          : file
            ? 'border-indigo-200 bg-indigo-50/40'
            : 'border-neutral-200 hover:border-indigo-300 hover:bg-neutral-50',
      )}
    >
      <input
        id="bimbingan-file"
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => onChange(e.target.files?.[0] ?? null)}
      />
      {file ? (
        <div className="flex items-center gap-3 w-full max-w-sm">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
            <FileIcon size={18} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-neutral-900 truncate">{file.name}</p>
            <p className="text-xs text-neutral-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              onChange(null);
            }}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-red-500 hover:bg-red-50"
            aria-label="Hapus file"
          >
            <X size={16} />
          </button>
        </div>
      ) : (
        <>
          <Upload className="text-neutral-400 mb-2" size={28} />
          <p className="text-sm font-bold text-neutral-900">
            Tarik & lepas file di sini
          </p>
          <p className="text-xs text-neutral-500 mt-1">
            atau klik untuk memilih · {hint}
          </p>
        </>
      )}
    </label>
  );
}
