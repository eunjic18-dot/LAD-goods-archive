import React, { useState, useEffect } from 'react';
import { useGoodsStorage } from '../context/GoodsStorageContext';
import { t } from '../utils/i18n';
import {
  X,
  LogOut,
  AlertCircle,
  Loader2,
  CheckCircle2,
  User,
} from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type AuthTab = 'google' | 'general';

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const {
    currentUser,
    loginWithGoogleOfficial,
    loginWithGeneralAccount,
    logout,
    isAdmin,
    currentLang,
  } = useGoodsStorage();

  const [activeTab, setActiveTab] = useState<AuthTab>('general');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successNotice, setSuccessNotice] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [pendingNewAccount, setPendingNewAccount] = useState<{
    username: string;
    password: string;
  } | null>(null);

  // Escape key handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  // Reset notices and loading when modal opens
  useEffect(() => {
    if (isOpen) {
      setErrorMessage('');
      setSuccessNotice('');
      setIsLoading(false);
      setPendingNewAccount(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  // Real Official Google Sign-In Popup
  const handleOfficialGoogleLogin = async () => {
    setIsLoading(true);
    setErrorMessage('');
    setSuccessNotice('');

    try {
      const res = await loginWithGoogleOfficial();
      setIsLoading(false);

      if (res.cancelled) {
        setErrorMessage('');
        return;
      }

      if (!res.success) {
        setErrorMessage(res.message || 'Google 로그인에 실패했습니다. 다시 시도해주세요.');
      } else {
        onClose();
      }
    } catch {
      setIsLoading(false);
      setErrorMessage('');
    }
  };

  // General Account Username & Password Login (Cloud Firestore Sync & Impersonation Prevention)
  const handleGeneralLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessNotice('');

    const clean = username.trim().toLowerCase().replace(/^@/, '');
    if (!clean) {
      setErrorMessage('아이디를 입력해주세요.');
      return;
    }

    const trimmedPass = password.trim();
    if (!trimmedPass || trimmedPass.length < 4) {
      setErrorMessage('계정 보호를 위해 비밀번호를 4자리 이상 입력해주세요.');
      return;
    }

    setIsLoading(true);
    setPendingNewAccount(null);
    try {
      const res = await loginWithGeneralAccount(clean, trimmedPass);
      setIsLoading(false);

      if (res.requiresRegistrationConfirm) {
        setPendingNewAccount({ username: clean, password: trimmedPass });
        return;
      }

      if (!res.success) {
        setErrorMessage(res.message || '로그인에 실패했습니다.');
        return;
      }

      setSuccessNotice(
        res.isNewUser
          ? `'${clean}' 계정이 새롭게 등록되었습니다! (설정한 비밀번호를 꼭 기억해 주세요)`
          : `'${clean}' 계정으로 로그인되었습니다! (클라우드 데이터 동기화 완료)`
      );
      setTimeout(() => {
        onClose();
      }, 700);
    } catch {
      setIsLoading(false);
      setErrorMessage('로그인 처리 중 오류가 발생했습니다. 다시 시도해주세요.');
    }
  };

  const handleConfirmCreateAccount = async () => {
    if (!pendingNewAccount) return;
    setIsLoading(true);
    setErrorMessage('');
    setSuccessNotice('');
    try {
      const res = await loginWithGeneralAccount(
        pendingNewAccount.username,
        pendingNewAccount.password,
        { confirmCreate: true }
      );
      setIsLoading(false);

      if (!res.success) {
        setPendingNewAccount(null);
        setErrorMessage(res.message || '계정 등록에 실패했습니다.');
        return;
      }

      const createdName = pendingNewAccount.username;
      setPendingNewAccount(null);
      setSuccessNotice(
        `'${createdName}' 계정이 새롭게 등록되었습니다! (설정한 비밀번호를 꼭 기억해 주세요)`
      );
      setTimeout(() => {
        onClose();
      }, 700);
    } catch {
      setIsLoading(false);
      setErrorMessage('계정 등록 중 오류가 발생했습니다. 다시 시도해주세요.');
    }
  };

  const handleCancelLoading = () => {
    setIsLoading(false);
    setErrorMessage('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-sm bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-200/90 flex flex-col transition-all max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between px-6 pt-5 pb-3">
          <div className="flex-1 min-w-0 pr-3">
            <h2 className="text-base font-bold text-slate-900 tracking-tight">
              {t('loginTitle', currentLang)}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 break-keep leading-relaxed">
              {t('loginSubtitle', currentLang)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center cursor-pointer transition-colors flex-shrink-0 z-10"
            title={t('close', currentLang)}
          >
            <X className="w-5 h-5 stroke-[2.5]" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          {/* Current Account Status */}
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2.5 truncate">
              {currentUser.avatarUrl ? (
                <img
                  src={currentUser.avatarUrl}
                  alt="avatar"
                  className="w-9 h-9 rounded-full border border-slate-200 bg-white flex-shrink-0 object-cover"
                />
              ) : (
                <div className="w-9 h-9 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center text-xs font-bold flex-shrink-0">
                  {currentUser.displayName.slice(0, 1).toUpperCase()}
                </div>
              )}

              <div className="truncate">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold text-slate-900 truncate">
                    {currentUser.displayName}
                  </span>
                  {isAdmin && (
                    <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-purple-100 text-purple-700 border border-purple-200">
                      {t('admin', currentLang)}
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-slate-400 truncate">
                  {currentUser.type === 'guest' ? t('guestMode', currentLang) : currentUser.identifier}
                </div>
              </div>
            </div>

            {currentUser.type !== 'guest' && (
              <button
                type="button"
                onClick={logout}
                className="text-xs text-rose-600 hover:text-rose-700 font-semibold flex items-center gap-1 px-2.5 py-1 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer flex-shrink-0"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{t('logout', currentLang)}</span>
              </button>
            )}
          </div>

          {/* Feedback messages */}
          {errorMessage && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
              <span className="font-medium break-keep leading-relaxed">{errorMessage}</span>
            </div>
          )}

          {successNotice && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
              <span className="font-medium break-keep">{successNotice}</span>
            </div>
          )}

          {/* Login Tabs: Google / X (Twitter) */}
          <div className="flex border-b border-slate-200 text-xs font-semibold">
            <button
              type="button"
              onClick={() => {
                setActiveTab('google');
                setErrorMessage('');
                setSuccessNotice('');
                setPendingNewAccount(null);
              }}
              className={`flex-1 py-2.5 flex items-center justify-center gap-1.5 border-b-2 transition-all cursor-pointer ${
                activeTab === 'google'
                  ? 'border-slate-900 text-slate-900 font-bold'
                  : 'border-transparent text-slate-400 hover:text-slate-700'
              }`}
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>Google</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab('general');
                setErrorMessage('');
                setSuccessNotice('');
                setPendingNewAccount(null);
              }}
              className={`flex-1 py-2.5 flex items-center justify-center gap-1.5 border-b-2 transition-all cursor-pointer ${
                activeTab === 'general'
                  ? 'border-slate-900 text-slate-900 font-bold'
                  : 'border-transparent text-slate-400 hover:text-slate-700'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>일반 로그인</span>
            </button>
          </div>

          {/* TAB 1: Google Official Login */}
          {activeTab === 'google' && (
            <div className="space-y-3 pt-2">
              <button
                type="button"
                onClick={handleOfficialGoogleLogin}
                disabled={isLoading}
                className="w-full py-3 px-4 rounded-2xl bg-white border border-slate-300 hover:border-slate-400 hover:bg-slate-50 text-slate-800 text-xs font-bold flex items-center justify-center gap-2.5 shadow-xs cursor-pointer transition-all disabled:opacity-50"
              >
                {isLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin text-slate-600" />
                ) : (
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>
                )}
                <span>{isLoading ? 'Google 계정 확인 중...' : t('googleLoginBtn', currentLang)}</span>
              </button>

              {isLoading && (
                <div className="text-center">
                  <button
                    type="button"
                    onClick={handleCancelLoading}
                    className="text-[11px] text-slate-400 hover:text-slate-600 underline cursor-pointer"
                  >
                    {t('cancel', currentLang)}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: General Account & Password Login (Cloud Synced) */}
          {activeTab === 'general' && (
            <div className="space-y-3 pt-2 text-xs">
              <form onSubmit={handleGeneralLoginSubmit} className="space-y-3">
                <div>
                  <label className="text-[11px] font-semibold text-slate-700 mb-1 block">
                    아이디
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="아이디 입력 (영문, 숫자 등)"
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value);
                      if (pendingNewAccount) setPendingNewAccount(null);
                    }}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs text-slate-900 font-medium focus:outline-none focus:border-slate-800"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-700 mb-1 block">
                    비밀번호
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="4자리 이상 입력 (기억할 수 있는 비밀번호)"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (pendingNewAccount) setPendingNewAccount(null);
                    }}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-slate-800"
                  />
                </div>

                {pendingNewAccount ? (
                  <div className="p-3.5 rounded-2xl bg-purple-50/90 border border-purple-200 space-y-2.5">
                    <div className="space-y-1">
                      <p className="text-xs font-bold text-purple-950">
                        새 계정으로 등록할까요?
                      </p>
                      <p className="text-[11px] text-purple-900 leading-relaxed break-keep">
                        <strong className="font-bold">'{pendingNewAccount.username}'</strong>은(는) 아직 등록되지 않은 아이디입니다. 기존 계정에 로그인하시려던 경우 아이디에 오타가 없는지 확인해 주세요.
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={isLoading}
                        onClick={() => setPendingNewAccount(null)}
                        className="flex-1 py-2 px-3 rounded-xl bg-white border border-purple-200 text-purple-900 hover:bg-purple-100/60 font-semibold text-[11px] cursor-pointer transition-colors"
                      >
                        다시 확인
                      </button>
                      <button
                        type="button"
                        disabled={isLoading}
                        onClick={handleConfirmCreateAccount}
                        className="flex-1 py-2 px-3 rounded-xl bg-purple-700 hover:bg-purple-800 text-white font-bold text-[11px] flex items-center justify-center gap-1 cursor-pointer shadow-xs transition-colors disabled:opacity-50"
                      >
                        {isLoading ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-white" />
                        ) : (
                          <span>새 계정으로 등록</span>
                        )}
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs flex items-center justify-center gap-2 cursor-pointer shadow-xs transition-colors mt-1 disabled:opacity-50"
                  >
                    {isLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin text-white" />
                    ) : (
                      <User className="w-3.5 h-3.5" />
                    )}
                    <span>{isLoading ? '확인 중...' : '로그인 / 시작하기'}</span>
                  </button>
                )}

                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-[11px] text-slate-500 leading-relaxed space-y-1 break-keep">
                  <p>
                    · 별도의 회원가입 절차 없이, 처음 입력하시는 아이디와 비밀번호로 계정이 자동 등록됩니다.
                  </p>
                  <p>
                    · 입력하신 정보는 구매 목록·위시리스트 저장 및 기기 간 동기화용으로 사용되므로 기억하기 쉬운 비밀번호로 설정해 주세요.
                  </p>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
