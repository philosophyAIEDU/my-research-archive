import { useEffect, useState } from 'react';
import { ExternalLink, KeyRound, ShieldCheck, Trash2, X } from 'lucide-react';

export default function ApiKeyModal({
  isOpen,
  apiKey,
  onClose,
  onSaveKey,
  onDeleteKey,
}) {
  const [inputValue, setInputValue] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setInputValue(apiKey || '');
      setSavedNotice(false);
    }
  }, [apiKey, isOpen]);

  if (!isOpen) return null;

  const isConnected = Boolean(apiKey && apiKey.trim());

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = inputValue.trim();
    if (!trimmed) return;
    onSaveKey(trimmed);
    setSavedNotice(true);
  };

  const handleDelete = () => {
    onDeleteKey();
    setInputValue('');
    setSavedNotice(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-blue-950/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-blue-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-blue-100 bg-blue-900 px-6 py-4">
          <div className="flex items-center gap-2">
            <KeyRound className="h-5 w-5 text-yellow-300" />
            <h3 className="font-editorial text-lg font-bold text-yellow-300">
              Gemini API 키 설정
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-blue-200 transition hover:bg-blue-800 hover:text-white"
            aria-label="닫기"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 px-6 py-5">
          {/* 상태 배지 */}
          <div className="flex items-center justify-between rounded-xl border border-blue-100 bg-blue-50/60 px-4 py-3">
            <span className="text-xs font-bold text-blue-950">현재 연결 상태</span>
            {isConnected ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                ✅ API 키 연결됨
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-yellow-100 px-3 py-1 text-xs font-bold text-amber-900">
                ⚠️ API 키 미등록
              </span>
            )}
          </div>

          {/* 입력 폼 */}
          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-blue-950">
                내 Gemini API 키 (AIza...)
              </label>
              <input
                type="password"
                value={inputValue}
                onChange={(e) => {
                  setInputValue(e.target.value);
                  setSavedNotice(false);
                }}
                placeholder="AIzaSy... 형태의 키를 붙여넣으세요"
                className="w-full rounded-xl border border-blue-200 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none"
              />
            </div>

            {savedNotice && (
              <p className="text-xs font-semibold text-emerald-700">
                브라우저에 API 키가 안전하게 저장되었습니다! 이제 AI 초고 생성을 바로 사용하실 수 있습니다.
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              {isConnected ? (
                <button
                  type="button"
                  onClick={handleDelete}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 px-3.5 py-2 text-xs font-bold text-rose-600 transition hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  키 삭제
                </button>
              ) : (
                <div />
              )}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl border border-blue-200 px-4 py-2 text-xs font-semibold text-blue-900 transition hover:bg-blue-50"
                >
                  닫기
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-blue-800 px-5 py-2 text-xs font-bold text-yellow-300 transition hover:bg-blue-700"
                >
                  저장
                </button>
              </div>
            </div>
          </form>

          {/* 보안 및 발급 안내 */}
          <div className="space-y-2 rounded-xl border border-blue-100 bg-[#F8FAFE] p-4 text-xs leading-relaxed text-slate-600">
            <div className="flex items-center gap-1.5 font-bold text-blue-900">
              <ShieldCheck className="h-4 w-4 text-blue-700" />
              안전 보관 안내
            </div>
            <p>
              입력하신 API 키는 <strong>GitHub이나 서버에 전송되지 않고</strong>, 오직 현재 사용 중인 브라우저의 저장소(<code>localStorage</code>)에만 보관됩니다.
            </p>
            <div className="pt-1">
              <a
                href="https://aistudio.google.com/apikey"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-bold text-blue-700 underline decoration-yellow-400 decoration-2 underline-offset-2 hover:text-blue-900"
              >
                Google AI Studio에서 무료 API 키 발급받기
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
