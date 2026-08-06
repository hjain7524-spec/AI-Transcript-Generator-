import React from 'react';
import { ErrorState } from '../types';
import { AlertTriangle, RefreshCw, Upload, Sparkles, X } from 'lucide-react';

interface ErrorAlertProps {
  error: ErrorState;
  onRetry: () => void;
  onDismiss: () => void;
  onSwitchToUpload?: () => void;
  onFileUploadDirect?: () => void;
}

export const ErrorAlert: React.FC<ErrorAlertProps> = ({
  error,
  onRetry,
  onDismiss,
  onSwitchToUpload,
  onFileUploadDirect,
}) => {
  if (!error.hasError) return null;

  const handleUploadClick = onSwitchToUpload || onFileUploadDirect;

  return (
    <div className="bg-red-500/10 border border-red-500/20 rounded-3xl p-5 sm:p-6 my-6 backdrop-blur-xl transition relative shadow-2xl">
      <button
        onClick={onDismiss}
        className="absolute top-4 right-4 text-red-400/60 hover:text-red-300 transition cursor-pointer p-1"
      >
        <X className="w-4 h-4" />
      </button>

      <div className="flex items-start gap-4">
        <div className="w-10 h-10 rounded-2xl bg-red-500/20 text-red-400 border border-red-500/30 flex items-center justify-center shrink-0 mt-0.5 shadow-lg shadow-red-900/30">
          <AlertTriangle className="w-5 h-5" />
        </div>

        <div className="flex-1 pr-6 space-y-2">
          <h3 className="text-base sm:text-lg font-bold text-red-200 tracking-tight">
            {error.title || 'Unable to Access Media'}
          </h3>
          <p className="text-xs sm:text-sm text-red-300/90 leading-relaxed font-sans font-medium whitespace-pre-line">
            {error.message}
          </p>

          {/* Action buttons */}
          <div className="pt-2 flex flex-wrap items-center gap-3">
            {error.retryable && (
              <button
                onClick={onRetry}
                className="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold uppercase tracking-wider text-white bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 transition shadow-lg flex items-center gap-2 cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Retry Download</span>
              </button>
            )}

            {error.canUploadDirectly && handleUploadClick && (
              <button
                onClick={handleUploadClick}
                className="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold uppercase tracking-wider text-red-200 bg-red-500/20 border border-red-500/30 hover:bg-red-500/30 transition flex items-center gap-2 cursor-pointer"
              >
                <Upload className="w-4 h-4 text-red-300" />
                <span>Upload Video Instead (Recommended)</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
