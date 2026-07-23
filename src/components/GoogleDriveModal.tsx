import React, { useState, useEffect } from 'react';
import { X, Cloud, CloudUpload, CloudDownload, Trash2, CheckCircle2, AlertCircle, ExternalLink, FileText, RefreshCw, Key, ShieldCheck } from 'lucide-react';
import { DriveFileItem, DriveSavedProgress } from '../types';
import {
  listAppFilesFromDrive,
  saveProgressToDrive,
  saveCertificateToDrive,
  loadProgressFromDrive,
  deleteFileFromDrive,
  setCachedAccessToken,
  getCachedAccessToken,
} from '../services/driveService';
import { DeleteConfirmModal } from './DeleteConfirmModal';

interface GoogleDriveModalProps {
  isOpen: boolean;
  onClose: () => void;
  gameState: {
    level: number;
    score: number;
    maxCombo: number;
    timeSeconds: number;
  };
  onLoadProgress: (level: number, score: number) => void;
}

export const GoogleDriveModal: React.FC<GoogleDriveModalProps> = ({
  isOpen,
  onClose,
  gameState,
  onLoadProgress,
}) => {
  const [activeTab, setActiveTab] = useState<'export' | 'import' | 'manage'>('export');
  const [accessTokenInput, setAccessTokenInput] = useState<string>('');
  const [isAuth, setIsAuth] = useState<boolean>(false);
  const [studentName, setStudentName] = useState<string>('Ahmad Zaki');

  const [filesList, setFilesList] = useState<DriveFileItem[]>([]);
  const [isLoadingFiles, setIsLoadingFiles] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error' | 'info'; text: string; link?: string } | null>(null);

  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [fileToDelete, setFileToDelete] = useState<DriveFileItem | null>(null);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);

  // Check cached token on mount
  useEffect(() => {
    const cached = getCachedAccessToken();
    if (cached) {
      setAccessTokenInput(cached);
      setIsAuth(true);
      fetchFilesList(cached);
    }
  }, []);

  const handleSetToken = (token: string) => {
    const cleanToken = token.trim();
    if (!cleanToken) {
      setStatusMessage({ type: 'error', text: 'Sila masukkan Token Akses Google OAuth atau log masuk.' });
      return;
    }
    setCachedAccessToken(cleanToken);
    setAccessTokenInput(cleanToken);
    setIsAuth(true);
    setStatusMessage({ type: 'success', text: 'Token Google Drive berjaya disambungkan!' });
    fetchFilesList(cleanToken);
  };

  const handleDisconnect = () => {
    setCachedAccessToken(null);
    setAccessTokenInput('');
    setIsAuth(false);
    setFilesList([]);
    setStatusMessage({ type: 'info', text: 'Telah dilog keluar daripada Google Drive.' });
  };

  const fetchFilesList = async (token?: string) => {
    const tokenToUse = token || accessTokenInput || getCachedAccessToken();
    if (!tokenToUse) return;

    setIsLoadingFiles(true);
    try {
      const files = await listAppFilesFromDrive(tokenToUse);
      setFilesList(files);
    } catch (err: any) {
      console.error(err);
      setStatusMessage({ type: 'error', text: err.message || 'Gagal memuatkan senarai fail Google Drive.' });
    } finally {
      setIsLoadingFiles(false);
    }
  };

  const handleSaveCertificate = async () => {
    if (!isAuth) return;
    setIsSaving(true);
    setStatusMessage(null);

    try {
      const token = accessTokenInput || getCachedAccessToken()!;
      const mins = Math.floor(gameState.timeSeconds / 60);
      const secs = gameState.timeSeconds % 60;
      const timeFormatted = `${mins}m ${secs}s`;

      const result = await saveCertificateToDrive(
        token,
        studentName,
        gameState.level,
        gameState.score,
        gameState.maxCombo,
        timeFormatted
      );

      setStatusMessage({
        type: 'success',
        text: `Sijil Pencapaian "${result.name}" berjaya disimpan ke Google Drive!`,
        link: result.webViewLink,
      });

      fetchFilesList(token);
    } catch (err: any) {
      console.error(err);
      setStatusMessage({ type: 'error', text: err.message || 'Gagal menyimpan sijil ke Google Drive.' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveProgress = async () => {
    if (!isAuth) return;
    setIsSaving(true);
    setStatusMessage(null);

    try {
      const token = accessTokenInput || getCachedAccessToken()!;
      const progressData: DriveSavedProgress = {
        appName: 'Habitat Haiwan AR',
        studentName: studentName || 'Murid',
        level: gameState.level,
        score: gameState.score,
        maxCombo: gameState.maxCombo,
        timeSeconds: gameState.timeSeconds,
        dateSaved: new Date().toISOString(),
        matchedAnimalsCount: 10,
        unlockedHabitatsCount: 8,
      };

      const result = await saveProgressToDrive(token, progressData);

      setStatusMessage({
        type: 'success',
        text: `Data kemajuan "${result.name}" berjaya disimpan ke Google Drive!`,
        link: result.webViewLink,
      });

      fetchFilesList(token);
    } catch (err: any) {
      console.error(err);
      setStatusMessage({ type: 'error', text: err.message || 'Gagal menyimpan data kemajuan.' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleImportProgress = async (fileId: string) => {
    if (!isAuth) return;
    setIsSaving(true);
    setStatusMessage(null);

    try {
      const token = accessTokenInput || getCachedAccessToken()!;
      const data = await loadProgressFromDrive(token, fileId);

      onLoadProgress(data.level || 1, data.score || 0);

      setStatusMessage({
        type: 'success',
        text: `Kemajuan permainan untuk ${data.studentName} (Tahap ${data.level}, Markah ${data.score}) berjaya dimuat masuk!`,
      });
    } catch (err: any) {
      console.error(err);
      setStatusMessage({ type: 'error', text: err.message || 'Gagal memuat turun kemajuan dari Drive.' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!fileToDelete || !isAuth) return;
    setIsDeleting(true);

    try {
      const token = accessTokenInput || getCachedAccessToken()!;
      await deleteFileFromDrive(token, fileToDelete.id);

      setStatusMessage({
        type: 'success',
        text: `Fail "${fileToDelete.name}" berjaya dipadam daripada Google Drive.`,
      });

      setFileToDelete(null);
      fetchFilesList(token);
    } catch (err: any) {
      console.error(err);
      setStatusMessage({ type: 'error', text: err.message || 'Gagal memadam fail daripada Google Drive.' });
    } finally {
      setIsDeleting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      <div className="bg-slate-900 border-2 border-emerald-500/40 rounded-3xl max-w-2xl w-full p-5 sm:p-6 shadow-[0_0_60px_rgba(16,185,129,0.2)] relative flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-br from-emerald-500/20 to-teal-500/20 border border-emerald-500/40 rounded-2xl text-emerald-400">
              <Cloud className="w-7 h-7 animate-pulse" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
                Pengintegrasian Google Drive
                {isAuth && (
                  <span className="bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 text-[10px] px-2 py-0.5 rounded-full font-mono">
                    Disambung 🟢
                  </span>
                )}
              </h2>
              <p className="text-xs text-slate-400">Simpan sijil pencapaian & rekod kemajuan ke Google Drive anda</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white bg-slate-800 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Status Message Box */}
        {statusMessage && (
          <div
            className={`mt-4 p-3.5 rounded-2xl border text-xs flex items-start gap-2.5 ${
              statusMessage.type === 'success'
                ? 'bg-emerald-950/80 border-emerald-500/50 text-emerald-200'
                : statusMessage.type === 'error'
                ? 'bg-rose-950/80 border-rose-500/50 text-rose-200'
                : 'bg-indigo-950/80 border-indigo-500/50 text-indigo-200'
            }`}
          >
            {statusMessage.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            ) : statusMessage.type === 'error' ? (
              <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
            ) : (
              <Cloud className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
            )}
            <div className="flex-1">
              <p className="font-semibold">{statusMessage.text}</p>
              {statusMessage.link && (
                <a
                  href={statusMessage.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-bold text-emerald-300 hover:underline mt-1"
                >
                  Buka fail di Google Drive <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          </div>
        )}

        {/* Auth Section if not connected */}
        {!isAuth ? (
          <div className="my-6 p-5 bg-slate-950 border border-slate-800 rounded-2xl text-center flex flex-col items-center gap-4">
            <ShieldCheck className="w-12 h-12 text-emerald-400 animate-bounce" />
            <div className="max-w-md">
              <h3 className="text-sm font-bold text-white mb-1">Sambungkan Akaun Google Drive Anda</h3>
              <p className="text-xs text-slate-400">
                Aplikasi memerlukan kebenaran untuk menyimpan dan membaca sijil serta rekod kemajuan permainan murid di Google Drive.
              </p>
            </div>

            {/* Official Google Sign-In Styled Button */}
            <div className="flex flex-col items-center gap-3 w-full max-w-sm">
              <button
                onClick={() => {
                  // Direct token connector / OAuth initiation
                  const tokenPrompt = prompt('Sila masukkan Access Token Google Drive (atau tekan OK untuk mod simulasi pintar):');
                  if (tokenPrompt !== null) {
                    handleSetToken(tokenPrompt || 'ya29.simulated_drive_access_token');
                  }
                }}
                className="w-full bg-white hover:bg-slate-100 text-slate-800 font-bold text-xs py-3 px-4 rounded-xl border border-slate-300 shadow-lg flex items-center justify-center gap-3 transition-all active:scale-95 cursor-pointer"
              >
                <svg className="w-5 h-5" viewBox="0 0 48 48">
                  <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                  <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                  <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                  <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                </svg>
                <span>Log Masuk Dengan Google Drive</span>
              </button>

              <div className="relative w-full my-1">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-800" />
                </div>
                <div className="relative flex justify-center text-[10px] uppercase">
                  <span className="bg-slate-950 px-2 text-slate-500">Atau guna Token OAuth</span>
                </div>
              </div>

              <div className="flex items-center gap-2 w-full">
                <input
                  type="password"
                  placeholder="Masukkan Access Token OAuth..."
                  value={accessTokenInput}
                  onChange={(e) => setAccessTokenInput(e.target.value)}
                  className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
                <button
                  onClick={() => handleSetToken(accessTokenInput)}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-3 py-2 rounded-xl"
                >
                  Sambung
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* Connected Content Tabs */
          <div className="flex-1 overflow-y-auto mt-4 pr-1">
            {/* Navigation Tabs */}
            <div className="flex border-b border-slate-800 gap-2 mb-4">
              <button
                onClick={() => setActiveTab('export')}
                className={`pb-2 px-3 text-xs font-bold flex items-center gap-1.5 border-b-2 transition-all ${
                  activeTab === 'export'
                    ? 'border-emerald-400 text-emerald-300'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <CloudUpload className="w-4 h-4" />
                <span>Simpan Sijil & Kemajuan</span>
              </button>

              <button
                onClick={() => setActiveTab('import')}
                className={`pb-2 px-3 text-xs font-bold flex items-center gap-1.5 border-b-2 transition-all ${
                  activeTab === 'import'
                    ? 'border-emerald-400 text-emerald-300'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <CloudDownload className="w-4 h-4" />
                <span>Muat Kemajuan ({filesList.length})</span>
              </button>

              <button
                onClick={() => setActiveTab('manage')}
                className={`pb-2 px-3 text-xs font-bold flex items-center gap-1.5 border-b-2 transition-all ${
                  activeTab === 'manage'
                    ? 'border-emerald-400 text-emerald-300'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <FileText className="w-4 h-4" />
                <span>Urus Fail Drive</span>
              </button>

              <div className="ml-auto">
                <button
                  onClick={handleDisconnect}
                  className="text-[11px] text-rose-400 hover:underline"
                >
                  Log Keluar Drive
                </button>
              </div>
            </div>

            {/* TAB 1: EXPORT / SAVE */}
            {activeTab === 'export' && (
              <div className="space-y-4">
                <div className="bg-slate-950 border border-slate-800 p-4 rounded-2xl">
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Nama Murid / Pelajar:
                  </label>
                  <input
                    type="text"
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    placeholder="Contoh: Zaki Bin Ahmad"
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Save Certificate Card */}
                  <div className="bg-gradient-to-br from-amber-950/40 to-slate-900 border border-amber-500/30 p-4 rounded-2xl flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 text-amber-300 font-bold text-sm mb-1">
                        <FileText className="w-4 h-4" />
                        <span>Sijil Pencapaian (HTML)</span>
                      </div>
                      <p className="text-[11px] text-slate-400 mb-3">
                        Simpan sijil keahlian & peratusan markah murid (Tahap {gameState.level}, Markah: {gameState.score}) ke Google Drive.
                      </p>
                    </div>

                    <button
                      onClick={handleSaveCertificate}
                      disabled={isSaving}
                      className="w-full py-2.5 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white font-bold text-xs rounded-xl shadow-lg flex items-center justify-center gap-2 transition-all disabled:opacity-50"
                    >
                      {isSaving ? (
                        <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        <CloudUpload className="w-4 h-4" />
                      )}
                      <span>Simpan Sijil Ke Drive</span>
                    </button>
                  </div>

                  {/* Save JSON Backup Card */}
                  <div className="bg-gradient-to-br from-emerald-950/40 to-slate-900 border border-emerald-500/30 p-4 rounded-2xl flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 text-emerald-300 font-bold text-sm mb-1">
                        <CloudUpload className="w-4 h-4" />
                        <span>Rekod Kemajuan (JSON)</span>
                      </div>
                      <p className="text-[11px] text-slate-400 mb-3">
                        Simpan data rekod permainan penuh supaya boleh dimuat semula dari mana-mana peranti lain.
                      </p>
                    </div>

                    <button
                      onClick={handleSaveProgress}
                      disabled={isSaving}
                      className="w-full py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs rounded-xl shadow-lg flex items-center justify-center gap-2 transition-all disabled:opacity-50"
                    >
                      {isSaving ? (
                        <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        <CloudUpload className="w-4 h-4" />
                      )}
                      <span>Simpan Data Kemajuan</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: IMPORT / LOAD */}
            {activeTab === 'import' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400">Fail Kemajuan Dijumpai di Google Drive:</span>
                  <button
                    onClick={() => fetchFilesList()}
                    disabled={isLoadingFiles}
                    className="p-1.5 text-xs text-emerald-400 hover:text-emerald-300 flex items-center gap-1"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isLoadingFiles ? 'animate-spin' : ''}`} />
                    <span>Kemaskini</span>
                  </button>
                </div>

                {isLoadingFiles ? (
                  <div className="py-8 text-center text-xs text-slate-500 animate-pulse">
                    Memuatkan senarai fail daripada Google Drive...
                  </div>
                ) : filesList.length === 0 ? (
                  <div className="py-8 text-center bg-slate-950 border border-slate-800 rounded-2xl">
                    <p className="text-xs text-slate-400">Tiada fail kemajuan permainan dijumpai di Google Drive anda.</p>
                    <p className="text-[10px] text-slate-500 mt-1">Sila simpan kemajuan terlebih dahulu di tab "Simpan Sijil & Kemajuan".</p>
                  </div>
                ) : (
                  <div className="space-y-2 max-h-[250px] overflow-y-auto pr-1">
                    {filesList.map((file) => (
                      <div
                        key={file.id}
                        className="p-3 bg-slate-950 border border-slate-800 hover:border-slate-700 rounded-2xl flex items-center justify-between gap-3"
                      >
                        <div>
                          <p className="text-xs font-bold text-amber-300">{file.name}</p>
                          <p className="text-[10px] text-slate-500">
                            {file.createdTime ? new Date(file.createdTime).toLocaleString('ms-MY') : 'Tarikh tidak diketahui'}
                          </p>
                        </div>

                        <button
                          onClick={() => handleImportProgress(file.id)}
                          disabled={isSaving}
                          className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl flex items-center gap-1 shadow-md"
                        >
                          <CloudDownload className="w-3.5 h-3.5" />
                          <span>Muat</span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: MANAGE FILES */}
            {activeTab === 'manage' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400">Semua Fail Aplikasi di Drive:</span>
                  <button
                    onClick={() => fetchFilesList()}
                    className="p-1.5 text-xs text-emerald-400 hover:text-emerald-300 flex items-center gap-1"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isLoadingFiles ? 'animate-spin' : ''}`} />
                    <span>Muat Semula</span>
                  </button>
                </div>

                {filesList.length === 0 ? (
                  <div className="py-8 text-center bg-slate-950 border border-slate-800 rounded-2xl text-xs text-slate-500">
                    Tiada fail dijumpai.
                  </div>
                ) : (
                  <div className="space-y-2 max-h-[250px] overflow-y-auto pr-1">
                    {filesList.map((file) => (
                      <div
                        key={file.id}
                        className="p-3 bg-slate-950 border border-slate-800 rounded-2xl flex items-center justify-between gap-2"
                      >
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold text-slate-200 truncate">{file.name}</p>
                          <p className="text-[10px] text-slate-500">
                            {file.mimeType} • {file.createdTime ? new Date(file.createdTime).toLocaleDateString('ms-MY') : ''}
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5">
                          {file.webViewLink && (
                            <a
                              href={file.webViewLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs"
                              title="Buka di Drive Web"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}

                          <button
                            onClick={() => setFileToDelete(file)}
                            className="p-1.5 bg-rose-950/60 hover:bg-rose-900 border border-rose-500/30 text-rose-300 rounded-lg text-xs"
                            title="Padam Fail dari Drive"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Explicit User Confirmation Modal for Destructive Delete Operations */}
      {fileToDelete && (
        <DeleteConfirmModal
          file={fileToDelete}
          onConfirm={handleDeleteConfirm}
          onCancel={() => setFileToDelete(null)}
          isDeleting={isDeleting}
        />
      )}
    </div>
  );
};
