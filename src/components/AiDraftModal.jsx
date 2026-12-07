import { useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Loader2,
  Save,
  Sparkles,
  X,
} from 'lucide-react';

const CONTENT_TYPES = [
  {
    id: 'column',
    label: '학술 칼럼/에세이 초고',
    category: '칼럼',
    guide: '도입(문제 제기) - 핵심 논지 2~3가지 - 결론 및 교육적 제언 구조의 설득력 있는 학술 칼럼 초고를 작성해 주세요.',
  },
  {
    id: 'lecture',
    label: '학부생 강의안 아이디어',
    category: '강의안',
    guide: '학습 목표, 도입 질문, 핵심 강의 내용(3개 소주제), 학생 참여형 토론/활동 아이디어, 정리 과제로 구성된 1차시 학부생 강의안을 작성해 주세요.',
  },
  {
    id: 'followup',
    label: '연구 후속 주제 3가지 제안',
    category: '연구 에세이',
    guide: '후속 연구 주제 3가지를 제안하고, 각 주제마다 [연구 제목], [연구 문제], [추천 연구 방법], [기대 의의]를 구조화하여 작성해 주세요.',
  },
];

const GEMINI_MODEL = 'gemini-3.5-flash-lite';

export default function AiDraftModal({
  isOpen,
  apiKey,
  researchItems,
  onClose,
  onSaveDraft,
  onOpenApiKeySettings,
}) {
  const [inputMode, setInputMode] = useState('topic'); // 'topic' | 'research'
  const [topicInput, setTopicInput] = useState('');
  const [selectedResearchId, setSelectedResearchId] = useState(
    researchItems[0]?.id || ''
  );
  const [contentTypeId, setContentTypeId] = useState('column');

  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // 생성 결과 (편집 가능)
  const [draftTitle, setDraftTitle] = useState('');
  const [draftContent, setDraftContent] = useState('');
  const [hasGenerated, setHasGenerated] = useState(false);

  if (!isOpen) return null;

  const selectedType =
    CONTENT_TYPES.find((t) => t.id === contentTypeId) || CONTENT_TYPES[0];
  const selectedResearch = researchItems.find(
    (r) => r.id === selectedResearchId
  );

  const handleGenerate = async () => {
    setErrorMsg('');

    const trimmedKey = (apiKey || '').trim();
    if (!trimmedKey) {
      setErrorMsg(
        '먼저 상단의 [Gemini API 키 설정]에서 API 키를 입력해 주세요.'
      );
      return;
    }

    let userContext = '';
    if (inputMode === 'topic') {
      if (!topicInput.trim()) {
        setErrorMsg('작성하고 싶은 주제나 아이디어를 입력해 주세요.');
        return;
      }
      userContext = `사용자 입력 주제: ${topicInput.trim()}`;
    } else {
      if (!selectedResearch) {
        setErrorMsg('참고할 연구 자료를 선택해 주세요.');
        return;
      }
      userContext = `참고 연구 자료 제목: ${selectedResearch.title}\n출처/분류: ${selectedResearch.source} (${selectedResearch.category})\n핵심 요약: ${selectedResearch.summary}\n키워드: ${(selectedResearch.tags || []).join(', ')}`;
    }

    setIsLoading(true);

    try {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(
        trimmedKey
      )}`;

      const systemInstructionText =
        '당신은 대한민국 대학의 교육학과 교수이자 학술 에디터입니다. 논리적이고 품격 있으며 읽기 쉽게 구조화된 한국어 초고를 작성합니다. 응답의 맨 첫 줄에는 반드시 "제목: [글 제목]" 형식으로 매력적이고 학술적인 제목을 적고, 한 줄 비운 뒤 본문을 작성하세요. 마크다운 기호(**, ## 등)는 과도하게 쓰지 말고 일반 노트에 바로 읽기 좋게 깔끔한 단락과 번호로 정리하세요.';

      const userPrompt = `[요청 콘텐츠 유형]\n${selectedType.label}\n\n[작성 가이드]\n${selectedType.guide}\n\n[기반 주제 / 연구 자료]\n${userContext}`;

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: systemInstructionText }],
          },
          contents: [
            {
              role: 'user',
              parts: [{ text: userPrompt }],
            },
          ],
          generationConfig: {
            temperature: 0.7,
          },
        }),
      });

      if (!response.ok) {
        if (response.status === 400 || response.status === 403) {
          throw new Error(
            'API 키가 올바르지 않거나 만료되었습니다. Google AI Studio에서 키를 다시 확인해 주세요.'
          );
        }
        if (response.status === 429) {
          throw new Error(
            '잠시 요청이 너무 많았습니다. 약 1분 뒤에 다시 시도해 주세요.'
          );
        }
        if (response.status === 404) {
          throw new Error(
            `요청한 모델(${GEMINI_MODEL})을 현재 API 키에서 찾을 수 없습니다. Google AI Studio에서 모델 사용 가능 여부를 확인해 주세요.`
          );
        }
        throw new Error(
          `AI 응답을 불러오는 중 오류가 발생했습니다. (오류 코드: ${response.status})`
        );
      }

      const data = await response.json();
      const rawText =
        data?.candidates?.[0]?.content?.parts
          ?.map((part) => part.text || '')
          .join('\n')
          .trim() || '';

      if (!rawText) {
        throw new Error(
          'AI가 빈 응답을 반환했습니다. 주제를 조금 더 구체적으로 적어 다시 시도해 주세요.'
        );
      }

      // 첫 줄의 "제목: ..." 추출
      const lines = rawText.split('\n');
      let parsedTitle = '';
      let parsedBody = rawText;

      if (lines[0] && /^제목\s*[:：]/.test(lines[0].trim())) {
        parsedTitle = lines[0].replace(/^제목\s*[:：]\s*/, '').trim();
        parsedBody = lines.slice(1).join('\n').trim();
      } else {
        parsedTitle =
          inputMode === 'topic'
            ? `[${selectedType.category}] ${topicInput.trim().slice(0, 40)}`
            : `[${selectedType.category}] ${selectedResearch.title.slice(0, 40)}`;
      }

      setDraftTitle(parsedTitle);
      setDraftContent(parsedBody);
      setHasGenerated(true);
    } catch (err) {
      if (err instanceof TypeError) {
        setErrorMsg(
          '네트워크 연결을 확인해 주세요. 인터넷 연결이 불안정하거나 요청이 차단되었습니다.'
        );
      } else {
        setErrorMsg(err.message || '알 수 없는 오류가 발생했습니다.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveToNotes = () => {
    if (!draftTitle.trim() || !draftContent.trim()) return;
    const today = new Date().toISOString().slice(0, 10);
    const baseTags =
      inputMode === 'research' && selectedResearch?.tags?.length
        ? [...selectedResearch.tags.slice(0, 2), 'AI초고']
        : [selectedType.category, 'AI초고'];

    onSaveDraft({
      id: `idea-${Date.now()}`,
      title: draftTitle.trim(),
      category: selectedType.category,
      status: '초고 작성중',
      updatedAt: today,
      tags: Array.from(new Set(baseTags)),
      content: draftContent.trim(),
    });

    // 상태 초기화 후 닫기
    setTopicInput('');
    setDraftTitle('');
    setDraftContent('');
    setHasGenerated(false);
    setErrorMsg('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-blue-950/60 p-4 backdrop-blur-xs">
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-blue-200 bg-white shadow-2xl">
        {/* 헤더 */}
        <div className="flex items-center justify-between border-b border-blue-100 bg-blue-900 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-yellow-300 text-blue-950">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <h3 className="font-editorial text-lg font-bold text-yellow-300">
                AI로 새 초고 / 아이디어 만들기
              </h3>
              <p className="text-[11px] text-blue-200">
                모델: {GEMINI_MODEL} · 브라우저에서 직접 호출
              </p>
            </div>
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

        {/* 본문 스크롤 영역 */}
        <div className="space-y-5 overflow-y-auto px-6 py-5">
          {/* API 키 미등록 경고 */}
          {!apiKey && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-yellow-300 bg-yellow-50 px-4 py-3 text-xs text-blue-950">
              <span className="flex items-center gap-2 font-medium">
                <AlertCircle className="h-4 w-4 shrink-0 text-amber-600" />
                아직 Gemini API 키가 등록되지 않았습니다. 먼저 API 키를 입력해 주세요.
              </span>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenApiKeySettings();
                }}
                className="rounded-lg bg-blue-900 px-3 py-1.5 text-xs font-bold text-yellow-300 transition hover:bg-blue-800"
              >
                🔑 API 키 설정 열기
              </button>
            </div>
          )}

          {/* 입력 방식 선택 */}
          <div>
            <label className="mb-2 block text-xs font-bold text-blue-900">
              1. 무엇을 바탕으로 작성할까요?
            </label>
            <div className="grid grid-cols-2 gap-2 rounded-xl border border-blue-200 bg-blue-50/50 p-1">
              <button
                type="button"
                onClick={() => setInputMode('topic')}
                className={`rounded-lg py-2 text-xs font-bold transition sm:text-sm ${
                  inputMode === 'topic'
                    ? 'bg-blue-800 text-yellow-300 shadow-xs'
                    : 'text-blue-900/70 hover:text-blue-950'
                }`}
              >
                직접 주제 입력하기
              </button>
              <button
                type="button"
                onClick={() => setInputMode('research')}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition sm:text-sm ${
                  inputMode === 'research'
                    ? 'bg-blue-800 text-yellow-300 shadow-xs'
                    : 'text-blue-900/70 hover:text-blue-950'
                }`}
              >
                <BookOpen className="h-4 w-4" />
                기존 연구 자료 불러오기
              </button>
            </div>
          </div>

          {/* 옵션 A 또는 B */}
          {inputMode === 'topic' ? (
            <div>
              <label className="mb-1.5 block text-xs font-bold text-blue-900">
                작성하고 싶은 주제
              </label>
              <textarea
                rows={3}
                value={topicInput}
                onChange={(e) => setTopicInput(e.target.value)}
                placeholder="예: 생성형 AI 시대에 예비교사가 갖춰야 할 질문 설계 역량과 평가 방식의 변화"
                className="w-full rounded-xl border border-blue-200 bg-white px-3.5 py-2.5 text-sm leading-relaxed focus:border-blue-600 focus:outline-none"
              />
            </div>
          ) : (
            <div>
              <label className="mb-1.5 block text-xs font-bold text-blue-900">
                참고할 내 연구 자료 선택
              </label>
              {researchItems.length === 0 ? (
                <p className="rounded-xl border border-dashed border-blue-200 p-4 text-xs text-slate-500">
                  아카이브에 저장된 연구 자료가 없습니다.
                </p>
              ) : (
                <>
                  <select
                    value={selectedResearchId}
                    onChange={(e) => setSelectedResearchId(e.target.value)}
                    className="w-full rounded-xl border border-blue-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-blue-600 focus:outline-none"
                  >
                    {researchItems.map((item) => (
                      <option key={item.id} value={item.id}>
                        [{item.category}] {item.title}
                      </option>
                    ))}
                  </select>
                  {selectedResearch && (
                    <div className="mt-2 rounded-xl border border-blue-100 bg-blue-50/50 p-3 text-xs leading-relaxed text-slate-600">
                      <span className="font-bold text-blue-900">요약 참고: </span>
                      {selectedResearch.summary}
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* 콘텐츠 유형 선택 */}
          <div>
            <label className="mb-2 block text-xs font-bold text-blue-900">
              2. 생성할 콘텐츠 유형 선택
            </label>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {CONTENT_TYPES.map((type) => (
                <button
                  key={type.id}
                  type="button"
                  onClick={() => setContentTypeId(type.id)}
                  className={`rounded-xl border px-3 py-2.5 text-left text-xs font-bold transition ${
                    contentTypeId === type.id
                      ? 'border-blue-700 bg-yellow-100 text-blue-950 ring-2 ring-yellow-300/70'
                      : 'border-blue-200 bg-white text-slate-700 hover:border-blue-400'
                  }`}
                >
                  {type.label}
                </button>
              ))}
            </div>
          </div>

          {/* 생성 버튼 */}
          <div className="flex items-center justify-end">
            <button
              type="button"
              disabled={isLoading}
              onClick={handleGenerate}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-800 px-5 py-2.5 text-sm font-bold text-yellow-300 shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  생성 중...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  {hasGenerated ? '다시 생성하기' : '✨ AI 초고 생성하기'}
                </>
              )}
            </button>
          </div>

          {/* 로딩 상태 */}
          {isLoading && (
            <div className="flex items-center gap-3 rounded-xl border border-blue-200 bg-blue-50 px-4 py-4 text-sm font-medium text-blue-900">
              <Loader2 className="h-5 w-5 shrink-0 animate-spin text-blue-700" />
              <span>AI가 연구 내용을 바탕으로 초고를 작성하고 있습니다...</span>
            </div>
          )}

          {/* 에러 메시지 */}
          {errorMsg && (
            <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs leading-relaxed font-medium text-rose-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* 미리보기 및 편집 영역 */}
          {hasGenerated && !isLoading && (
            <div className="space-y-3 rounded-2xl border-2 border-yellow-300 bg-[#F8FAFE] p-4 sm:p-5">
              <div className="flex items-center gap-2 text-xs font-bold text-blue-900">
                <CheckCircle2 className="h-4 w-4 text-blue-700" />
                AI 초고가 완성되었습니다! 내용을 자유롭게 다듬은 뒤 저장해 보세요.
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  제목
                </label>
                <input
                  type="text"
                  value={draftTitle}
                  onChange={(e) => setDraftTitle(e.target.value)}
                  className="w-full rounded-xl border border-blue-200 bg-white px-3.5 py-2 text-sm font-bold text-blue-950 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  초고 본문
                </label>
                <textarea
                  rows={9}
                  value={draftContent}
                  onChange={(e) => setDraftContent(e.target.value)}
                  className="w-full rounded-xl border border-blue-200 bg-white px-3.5 py-2.5 text-sm leading-7 text-slate-800 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={handleSaveToNotes}
                  className="inline-flex items-center gap-2 rounded-xl bg-yellow-300 px-5 py-2.5 text-sm font-bold text-blue-950 shadow-sm transition hover:bg-yellow-200"
                >
                  <Save className="h-4 w-4" />
                  💾 내 아이디어 노트에 바로 저장하기
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
