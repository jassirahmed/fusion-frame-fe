"use client";

import { useCallback, useState } from "react";
import { useDropzone, FileRejection } from "react-dropzone";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, X, FileImage, Film, Loader2 } from "lucide-react";
import { formatFileSize } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface FileUploadProps {
  onFile: (file: File, url?: string) => void;
  onRemove?: () => void;
  accept?: Record<string, string[]>;
  maxSize?: number;
  preview?: string | null;
  isUploading?: boolean;
  uploadProgress?: number;
  className?: string;
  label?: string;
  description?: string;
  disabled?: boolean;
}

export function FileUpload({
  onFile,
  onRemove,
  accept = { "image/*": [".jpg", ".jpeg", ".png", ".webp", ".gif"] },
  maxSize = 20 * 1024 * 1024,
  preview,
  isUploading = false,
  uploadProgress = 0,
  className,
  label = "Drop your file here",
  description = "or click to browse",
  disabled = false,
}: FileUploadProps) {
  const [dragError, setDragError] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [localPreview, setLocalPreview] = useState<string | null>(null);

  const previewUrl = preview || localPreview;

  const onDrop = useCallback(
    (acceptedFiles: File[], rejectedFiles: FileRejection[]) => {
      setDragError(null);
      if (rejectedFiles.length > 0) {
        const error = rejectedFiles[0].errors[0]?.message || "Invalid file";
        setDragError(error);
        return;
      }
      if (acceptedFiles.length > 0) {
        const file = acceptedFiles[0];
        setSelectedFile(file);
        const objectUrl = URL.createObjectURL(file);
        setLocalPreview(objectUrl);
        onFile(file, objectUrl);
      }
    },
    [onFile],
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept,
    maxSize,
    disabled: disabled || isUploading,
    multiple: false,
  });

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedFile(null);
    if (localPreview) URL.revokeObjectURL(localPreview);
    setLocalPreview(null);
    onRemove?.();
  };

  const isImage = Object.keys(accept).some((k) => k.startsWith("image/"));

  if (previewUrl && !isUploading) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className={cn(
          "relative rounded-xl overflow-hidden bg-white/[0.04] border border-white/[0.08]",
          className,
        )}
      >
        {isImage ? (
          <img
            src={previewUrl}
            alt="Preview"
            className="w-full h-full object-contain max-h-64"
          />
        ) : (
          <div className="flex flex-col items-center justify-center h-40 gap-3">
            <Film className="w-10 h-10 text-purple-400" />
            <p className="text-sm text-gray-300">{selectedFile?.name}</p>
          </div>
        )}
        {selectedFile && (
          <div className="absolute bottom-0 left-0 right-0 bg-black/60 backdrop-blur-sm px-3 py-2 flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs text-gray-300 min-w-0">
              <FileImage className="w-3 h-3 flex-shrink-0" />
              <span className="truncate">{selectedFile.name}</span>
              <span className="text-gray-500 flex-shrink-0">
                · {formatFileSize(selectedFile.size)}
              </span>
            </div>
            <button
              onClick={handleRemove}
              className="ml-2 p-1 rounded-full bg-white/10 hover:bg-red-500/20 text-gray-400 hover:text-red-400 transition-all flex-shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </motion.div>
    );
  }

  return (
    <div className={cn("relative", className)}>
      <div
        {...getRootProps()}
        className={cn(
          "relative border-2 border-dashed rounded-xl transition-all duration-200 cursor-pointer",
          "flex flex-col items-center justify-center p-8 gap-4 min-h-[160px]",
          isDragActive
            ? "border-purple-500 bg-purple-500/10"
            : "border-white/[0.12] bg-white/[0.03] hover:border-purple-500/50 hover:bg-white/[0.05]",
          (disabled || isUploading) && "opacity-50 cursor-not-allowed",
        )}
      >
        <input {...getInputProps()} />

        {isUploading ? (
          <div className="flex flex-col items-center gap-3 w-full">
            <Loader2 className="w-8 h-8 text-purple-400 animate-spin" />
            <p className="text-sm text-gray-400">Uploading...</p>
            <div className="w-full max-w-[200px] h-1.5 bg-white/[0.08] rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-violet-600 to-purple-500 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${uploadProgress}%` }}
                transition={{ ease: "easeOut" }}
              />
            </div>
            <p className="text-xs text-gray-500">{uploadProgress}%</p>
          </div>
        ) : (
          <>
            <AnimatePresence>
              {isDragActive ? (
                <motion.div
                  key="drag"
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.8, opacity: 0 }}
                  className="w-14 h-14 rounded-2xl bg-purple-500/20 flex items-center justify-center"
                >
                  <Upload className="w-7 h-7 text-purple-400" />
                </motion.div>
              ) : (
                <motion.div
                  key="idle"
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.8, opacity: 0 }}
                  className="w-14 h-14 rounded-2xl bg-white/[0.06] flex items-center justify-center"
                >
                  <Upload className="w-7 h-7 text-gray-400" />
                </motion.div>
              )}
            </AnimatePresence>
            <div className="text-center">
              <p className="text-sm font-medium text-gray-300">
                {isDragActive ? "Drop to upload" : label}
              </p>
              <p className="text-xs text-gray-500 mt-1">{description}</p>
              <p className="text-xs text-gray-600 mt-1">
                Max size: {formatFileSize(maxSize)}
              </p>
            </div>
          </>
        )}
      </div>

      {dragError && (
        <motion.p
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-xs text-red-400 mt-2 text-center"
        >
          {dragError}
        </motion.p>
      )}
    </div>
  );
}
