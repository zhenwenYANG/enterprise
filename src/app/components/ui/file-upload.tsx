import React, { useRef, useState } from 'react';
import { UploadCloud, X, FileCheck, Loader2 } from 'lucide-react';
import { cn } from './utils';

export interface FileUploadProps {
  accept?: string;
  maxSize?: number;
  onFileSelect?: (file: File) => void;
  onFolderSelect?: (files: File[], folderName: string) => void;
  className?: string;
  disabled?: boolean;
  uploadType?: 'file' | 'folder';
}

export function FileUpload({
  accept = '.onnx',
  maxSize = 2 * 1024 * 1024 * 1024,
  onFileSelect,
  onFolderSelect,
  className,
  disabled = false,
  uploadType = 'file',
}: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedFolder, setSelectedFolder] = useState<{files: File[]; name: string} | null>(null);
  const [error, setError] = useState<string>('');
  const inputRef = useRef<HTMLInputElement>(null);

  const validateFile = (file: File): string | null => {
    if (accept && !file.name.match(new RegExp(`${accept.replace('.', '\\.')}$`, 'i'))) {
      return `文件格式不正确，仅支持 ${accept} 格式`;
    }
    if (maxSize && file.size > maxSize) {
      const maxSizeMB = (maxSize / 1024 / 1024).toFixed(0);
      return `文件大小超过限制（最大 ${maxSizeMB}MB）`;
    }
    return null;
  };

  const handleFile = (file: File) => {
    setError('');
    const errorMsg = validateFile(file);
    if (errorMsg) {
      setError(errorMsg);
      return;
    }
    setSelectedFile(file);
    setSelectedFolder(null);
    onFileSelect?.(file);
  };

  const handleFolder = (files: File[]) => {
    if (files.length === 0) {
      setError('文件夹为空');
      return;
    }
    
    const folderPath = files[0].webkitRelativePath;
    const folderName = folderPath.split('/')[0];
    
    setError('');
    setSelectedFile(null);
    setSelectedFolder({ files, name: folderName });
    onFolderSelect?.(files, folderName);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    if (disabled) return;

    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      if (uploadType === 'folder') {
        handleFolder(files);
      } else {
        handleFile(files[0]);
      }
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      if (uploadType === 'folder') {
        handleFolder(Array.from(files));
      } else {
        handleFile(files[0]);
      }
    }
  };

  const handleClick = () => {
    if (!disabled) {
      inputRef.current?.click();
    }
  };

  const handleRemove = () => {
    setSelectedFile(null);
    setError('');
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  return (
    <div className={cn('w-full', className)}>
      <input
        ref={inputRef}
        type="file"
        accept={uploadType === 'file' ? accept : undefined}
        onChange={handleFileInputChange}
        className="hidden"
        disabled={disabled}
        {...(uploadType === 'folder' ? { webkitdirectory: '', directory: '' } as any : {})}
        multiple={uploadType === 'folder'}
      />

      <div
        onClick={handleClick}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          'relative flex flex-col items-center justify-center border-2 border-dashed rounded-lg p-8 transition-colors cursor-pointer',
          isDragging && !disabled && 'border-zinc-900 bg-zinc-50',
          !isDragging && !disabled && 'border-zinc-200 hover:border-zinc-300 hover:bg-zinc-50',
          disabled && 'border-zinc-100 bg-zinc-50 cursor-not-allowed opacity-60',
          error && 'border-red-300 bg-red-50'
        )}
      >
        {!selectedFile && !selectedFolder ? (
          <>
            <UploadCloud className={cn(
              'w-12 h-12 mb-4',
              isDragging ? 'text-zinc-900' : 'text-zinc-400'
            )} />
            <p className="text-sm font-medium text-zinc-900 mb-1">
              {uploadType === 'folder' ? '点击选择文件夹或拖拽到此处' : '点击选择文件或拖拽到此处'}
            </p>
            <p className="text-xs text-zinc-500">
              {uploadType === 'folder' 
                ? 'YOLO 训练输出文件夹（包含 args.yaml、info.json、results.csv、weights/）'
                : `支持 ${accept} 格式，最大 ${(maxSize / 1024 / 1024).toFixed(0)}MB`
              }
            </p>
          </>
        ) : selectedFile ? (
          <div className="flex items-center gap-3 w-full">
            <FileCheck className="w-8 h-8 text-green-600 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-zinc-900 truncate">
                {selectedFile.name}
              </p>
              <p className="text-xs text-zinc-500">
                {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
              </p>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleRemove();
              }}
              className="p-1 hover:bg-zinc-100 rounded transition-colors"
              disabled={disabled}
            >
              <X className="w-4 h-4 text-zinc-500" />
            </button>
          </div>
        ) : selectedFolder ? (
          <div className="flex items-center gap-3 w-full">
            <FileCheck className="w-8 h-8 text-green-600 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-zinc-900 truncate">
                {selectedFolder.name}
              </p>
              <p className="text-xs text-zinc-500">
                {selectedFolder.files.length} 个文件
              </p>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleRemove();
              }}
              className="p-1 hover:bg-zinc-100 rounded transition-colors"
              disabled={disabled}
            >
              <X className="w-4 h-4 text-zinc-500" />
            </button>
          </div>
        ) : null}
      </div>

      {error && (
        <div className="mt-2 text-xs text-red-600 flex items-center gap-1">
          <span className="font-medium">错误：</span>
          {error}
        </div>
      )}
    </div>
  );
}
