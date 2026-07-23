import React from 'react';
import { AlertTriangle, Trash2, X } from 'lucide-react';
import { DriveFileItem } from '../types';

interface DeleteConfirmModalProps {
  file: DriveFileItem;
  onConfirm: () => void;
  onCancel: () => void;
  isDeleting: boolean;
}

export const DeleteConfirmModal: React.FC<DeleteConfirmModalProps> = ({
  file,
  onConfirm,
  onCancel,
  isDeleting,
}) => {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      <div className="bg-slate-900 border-2 border-rose-500/50 rounded-3xl max-w-md w-full p-6 shadow-[0_0_50px_rgba(244,63,94,0.3)] relative">
        {/* Close Button */}
        <button
          onClick={onCancel}
          disabled={isDeleting}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white bg-slate-800 rounded-full transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Warning Icon & Title */}
        <div className="flex items-center gap-3 mb-4">
          <div className="p-3 bg-rose-500/20 border border-rose-500/40 rounded-2xl text-rose-400">
            <AlertTriangle className="w-8 h-8 animate-bounce" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">Sahkan Memadam Fail Drive</h3>
            <p className="text-xs text-rose-300">Tindakan ini tidak boleh dibatalkan!</p>
          </div>
        </div>

        {/* File Info Box */}
        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 mb-6">
          <p className="text-xs text-slate-400 mb-1">Fail yang akan dipadam daripada Google Drive:</p>
          <p className="text-sm font-bold text-amber-300 break-all">{file.name}</p>
          {file.createdTime && (
            <p className="text-xs text-slate-500 mt-1">
              Tarikh: {new Date(file.createdTime).toLocaleString('ms-MY')}
            </p>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3 justify-end">
          <button
            onClick={onCancel}
            disabled={isDeleting}
            className="px-4 py-2.5 rounded-xl border border-slate-700 bg-slate-800 text-slate-300 text-xs font-semibold hover:bg-slate-700 transition-all"
          >
            Batal
          </button>

          <button
            onClick={onConfirm}
            disabled={isDeleting}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 text-white text-xs font-bold flex items-center gap-2 shadow-lg shadow-rose-900/40 transition-all disabled:opacity-50"
          >
            {isDeleting ? (
              <>
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Memadam...</span>
              </>
            ) : (
              <>
                <Trash2 className="w-4 h-4" />
                <span>Padam Fail Sekarang</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
