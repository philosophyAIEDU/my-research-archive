import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  ExternalLink,
  FileText,
  KeyRound,
  Lightbulb,
  Lock,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Tag,
  Trash2,
  Unlock,
} from 'lucide-react';
import { INITIAL_IDEA_ITEMS, INITIAL_RESEARCH_ITEMS } from './data/sampleData';
import ResearchModal from './components/ResearchModal';
import IdeaModal from './components/IdeaModal';
import ApiKeyModal from './components/ApiKeyModal';
import AiDraftModal from './components/AiDraftModal';

const RESEARCH_STORAGE_KEY = 'edu_research_archive_v1';
const IDEA_STORAGE_KEY = 'edu_content_ideas_v1';
const GEMINI_API_KEY_STORAGE = 'gemini_api_key';

function loadFromStorage(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    if (!saved) return fallback;
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState('research');
  const [isAdmin, setIsAdmin] = useState(false);

  // 연구 아카이브 상태
  const [researchItems, setResearchItems] = useState(() =>
    loadFromStorage(RESEARCH_STORAGE_KEY, INITIAL_RESEARCH_ITEMS)
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState('전체');
  const [researchModalOpen, setResearchModalOpen] = useState(false);
  const [editingResearch, setEditingResearch] = useState(null);

  // 콘텐츠 아이디어 상태
  const [ideaItems, setIdeaItems] = useState(() =>
    loadFromStorage(IDEA_STORAGE_KEY, INITIAL_IDEA_ITEMS)
  );
  const [selectedIdeaId, setSelectedIdeaId] = useState(() => {
    const initial = loadFromStorage(IDEA_STORAGE_KEY, INITIAL_IDEA_ITEMS);
    return initial[0]?.id || null;
  });
  const [ideaCategoryFilter, setIdeaCategoryFilter] = useState('전체');
  const [ideaModalOpen, setIdeaModalOpen] = useState(false);
  const [editingIdea, setEditingIdea] = useState(null);

  // 관리자 전용 Gemini API 키 & AI 초고 생성 모달 상태 (localStorage 전용)
  const [geminiApiKey, setGeminiApiKey] = useState(() => {
    try {
      return localStorage.getItem(GEMINI_API_KEY_STORAGE) || '';
    } catch {
      return '';
    }
  });
  const [apiKeyModalOpen, setApiKeyModalOpen] = useState(false);
  const [aiDraftModalOpen, setAiDraftModalOpen] = useState(false);

  const handleSaveApiKey = (key) => {
    setGeminiApiKey(key);
    try {
      localStorage.setItem(GEMINI_API_KEY_STORAGE, key);
    } catch {
      // ignore storage errors
    }
  };

  const handleDeleteApiKey = () => {
    setGeminiApiKey('');
    try {
      localStorage.removeItem(GEMINI_API_KEY_STORAGE);
    } catch {
      // ignore storage errors
    }
  };

  useEffect(() => {
    localStorage.setItem(RESEARCH_STORAGE_KEY, JSON.stringify(researchItems));
  }, [researchItems]);

  useEffect(() => {
    localStorage.setItem(IDEA_STORAGE_KEY, JSON.stringify(ideaItems));
  }, [ideaItems]);

  const allTags = useMemo(() => {
    const tagSet = new Set();
    researchItems.forEach((item) => {
      item.tags?.forEach((tag) => tagSet.add(tag));
    });
    return ['전체', ...Array.from(tagSet)];
  }, [researchItems]);

  const filteredResearch = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return researchItems.filter((item) => {
      const matchesTag =
        selectedTag === '전체' || item.tags?.includes(selectedTag);
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.source.toLowerCase().includes(q) ||
        item.tags?.some((t) => t.toLowerCase().includes(q));
      return matchesTag && matchesQuery;
    });
  }, [researchItems, searchQuery, selectedTag]);

  const filteredIdeas = useMemo(() => {
    if (ideaCategoryFilter === '전체') return ideaItems;
    return ideaItems.filter((item) => item.category === ideaCategoryFilter);
  }, [ideaItems, ideaCategoryFilter]);

  const selectedIdea = useMemo(() => {
    return (
      filteredIdeas.find((item) => item.id === selectedIdeaId) ||
      filteredIdeas[0] ||
      null
    );
  }, [filteredIdeas, selectedIdeaId]);

  // 연구 자료 CRUD
  const handleSaveResearch = (savedItem) => {
    setResearchItems((prev) => {
      const exists = prev.some((item) => item.id === savedItem.id);
      if (exists) {
        return prev.map((item) => (item.id === savedItem.id ? savedItem : item));
      }
      return [savedItem, ...prev];
    });
    setResearchModalOpen(false);
    setEditingResearch(null);
  };

  const handleDeleteResearch = (id) => {
    if (!window.confirm('이 연구 자료를 삭제할까요?')) return;
    setResearchItems((prev) => prev.filter((item) => item.id !== id));
  };

  // 아이디어 CRUD
  const handleSaveIdea = (savedItem) => {
    setIdeaItems((prev) => {
      const exists = prev.some((item) => item.id === savedItem.id);
      if (exists) {
        return prev.map((item) => (item.id === savedItem.id ? savedItem : item));
      }
      return [savedItem, ...prev];
    });
    setSelectedIdeaId(savedItem.id);
    setIdeaModalOpen(false);
    setEditingIdea(null);
  };

  const handleDeleteIdea = (id) => {
    if (!window.confirm('이 아이디어/초고를 삭제할까요?')) return;
    setIdeaItems((prev) => {
      const next = prev.filter((item) => item.id !== id);
      if (selectedIdeaId === id) {
        setSelectedIdeaId(next[0]?.id || null);
      }
      return next;
    });
  };

  const statusBadgeStyle = (status) => {
    if (status === '완성') return 'bg-blue-50 text-blue-800 border-blue-200';
    if (status === '초고 작성중') return 'bg-yellow-100 text-yellow-900 border-yellow-300';
    return 'bg-slate-100 text-slate-600 border-slate-200';
  };

  return (
    <div className="min-h-screen bg-[#F4F7FC] text-slate-900">
      {/* 상단 블루 & 옐로우 포인트 라인 */}
      <div className="h-1.5 w-full bg-gradient-to-r from-blue-800 via-blue-600 to-yellow-400" />

      {/* 상단 에디토리얼 헤더 */}
      <header className="sticky top-0 z-30 border-b border-blue-100 bg-white/95 shadow-2xs backdrop-blur-sm">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col gap-4 py-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-900 text-yellow-300 shadow-sm ring-2 ring-yellow-300/70">
                <BookOpen className="h-5 w-5" />
              </div>
              <div>
                <h1 className="font-editorial text-lg font-bold tracking-tight text-blue-950 sm:text-xl">
                  교육학 연구 아카이브 &amp; 아이디어 노트
                </h1>
                <p className="text-xs font-medium text-blue-700/75">
                  Education Research Archive &amp; Editorial Workspace
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 md:justify-end">
              {/* 탭 전환 메뉴 */}
              <nav className="flex rounded-xl border border-blue-200/80 bg-blue-50/70 p-1">
                <button
                  type="button"
                  onClick={() => setActiveTab('research')}
                  className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-semibold transition ${
                    activeTab === 'research'
                      ? 'bg-blue-800 text-white shadow-xs'
                      : 'text-blue-900/70 hover:text-blue-950'
                  }`}
                >
                  <FileText className="h-4 w-4" />
                  연구 아카이브
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('ideas')}
                  className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-semibold transition ${
                    activeTab === 'ideas'
                      ? 'bg-blue-800 text-white shadow-xs'
                      : 'text-blue-900/70 hover:text-blue-950'
                  }`}
                >
                  <Lightbulb className="h-4 w-4" />
                  콘텐츠 아이디어
                </button>
              </nav>

              {/* 관리자 로그인 (데모) 토글 */}
              <button
                type="button"
                onClick={() => setIsAdmin((prev) => !prev)}
                className={`flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition sm:text-sm ${
                  isAdmin
                    ? 'border-yellow-400 bg-yellow-300 text-blue-950 shadow-xs'
                    : 'border-blue-200 bg-white text-blue-900 hover:border-blue-400 hover:bg-blue-50'
                }`}
              >
                {isAdmin ? (
                  <>
                    <Unlock className="h-4 w-4 text-blue-900" />
                    관리자 모드 ON (데모)
                  </>
                ) : (
                  <>
                    <Lock className="h-4 w-4 text-blue-600" />
                    관리자 로그인 (데모)
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* 관리자 모드 안내 배너 */}
      {isAdmin && (
        <div className="border-b border-yellow-300 bg-yellow-100">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-2.5 text-xs font-medium text-blue-950 sm:px-6">
            <span>
              <strong className="rounded bg-blue-900 px-1.5 py-0.5 text-yellow-300">
                데모 관리자 모드
              </strong>{' '}
              가 활성화되었습니다. 자료 추가·수정·삭제 내용은 현재 브라우저에 임시 저장됩니다. (3교시에 Firebase DB와 연결됩니다)
            </span>
          </div>
        </div>
      )}

      {/* 메인 콘텐츠 */}
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        {activeTab === 'research' ? (
          <section>
            {/* 블루 & 옐로우 히어로 배너 */}
            <div className="mb-8 rounded-2xl border border-blue-200/80 bg-gradient-to-br from-blue-900 via-blue-800 to-blue-950 p-6 text-white shadow-md sm:p-8">
              <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                <div>
                  <span className="inline-flex items-center rounded-full bg-yellow-300 px-3 py-0.5 text-xs font-bold tracking-wide text-blue-950 uppercase">
                    Research Archive
                  </span>
                  <h2 className="font-editorial mt-3 text-2xl font-bold text-white sm:text-3xl">
                    연구 자료 아카이브
                  </h2>
                  <p className="mt-2 max-w-2xl text-sm leading-relaxed text-blue-100">
                    발표한 학술 논문, 대학원 세미나 강의안, 연구 보고서를 주제별로 정리한 공간입니다. 키워드 검색과 태그 필터로 원하는 자료를 빠르게 찾을 수 있습니다.
                  </p>
                </div>

                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingResearch(null);
                      setResearchModalOpen(true);
                    }}
                    className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-yellow-300 px-4 py-2.5 text-sm font-bold text-blue-950 shadow-sm transition hover:bg-yellow-200"
                  >
                    <Plus className="h-4 w-4" />
                    새 연구 자료 추가
                  </button>
                )}
              </div>
            </div>

            {/* 검색창 및 태그 필터 */}
            <div className="mb-6 space-y-4 rounded-2xl border border-blue-100 bg-white p-4 shadow-2xs sm:p-5">
              <div className="relative max-w-md">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-blue-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="논문 제목, 요약, 키워드로 검색..."
                  className="w-full rounded-xl border border-blue-200 bg-blue-50/30 py-2.5 pr-4 pl-10 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="mr-1 inline-flex items-center gap-1 text-xs font-semibold text-blue-900">
                  <Tag className="h-3.5 w-3.5 text-blue-600" />
                  키워드:
                </span>
                {allTags.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setSelectedTag(tag)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                      selectedTag === tag
                        ? 'bg-blue-800 text-yellow-300 shadow-2xs'
                        : 'border border-blue-200 bg-blue-50/50 text-blue-900 hover:border-yellow-400 hover:bg-yellow-100/80'
                    }`}
                  >
                    {tag === '전체' ? '전체 보기' : `#${tag}`}
                  </button>
                ))}
              </div>
            </div>

            {/* 연구 자료 리스트 */}
            {filteredResearch.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-blue-300 bg-white py-16 text-center">
                <p className="text-sm text-slate-500">
                  조건에 맞는 연구 자료가 없습니다.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {filteredResearch.map((item) => (
                  <article
                    key={item.id}
                    className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-blue-100 bg-white p-6 shadow-2xs transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
                  >
                    <div className="absolute top-0 left-0 h-1 w-full bg-gradient-to-r from-blue-700 to-yellow-400 opacity-75 transition group-hover:opacity-100" />

                    <div>
                      <div className="mb-3 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs">
                          <span className="rounded-md bg-yellow-100 px-2.5 py-0.5 font-bold text-blue-950 ring-1 ring-yellow-300/80">
                            {item.category}
                          </span>
                          <span className="font-medium text-blue-700/80">
                            {item.source}
                          </span>
                        </div>

                        {isAdmin && (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingResearch(item);
                                setResearchModalOpen(true);
                              }}
                              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-blue-50 hover:text-blue-800"
                              title="수정"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteResearch(item.id)}
                              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                              title="삭제"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        )}
                      </div>

                      <h3 className="font-editorial text-lg leading-snug font-bold text-blue-950">
                        {item.title}
                      </h3>

                      <p className="mt-3 text-sm leading-relaxed text-slate-600">
                        {item.summary}
                      </p>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-blue-50 pt-4">
                      <div className="flex flex-wrap gap-1.5">
                        {item.tags?.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-md bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-800"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>

                      {item.url && (
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-800 transition hover:bg-yellow-300 hover:text-blue-950"
                        >
                          자료 보기
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        ) : (
          <section>
            {/* 콘텐츠 아이디어 블루 & 옐로우 헤더 배너 */}
            <div className="mb-8 rounded-2xl border border-blue-200/80 bg-gradient-to-br from-blue-900 via-blue-800 to-blue-950 p-6 text-white shadow-md sm:p-8">
              <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
                <div>
                  <span className="inline-flex items-center rounded-full bg-yellow-300 px-3 py-0.5 text-xs font-bold tracking-wide text-blue-950 uppercase">
                    Editorial Notes &amp; Drafts
                  </span>
                  <h2 className="font-editorial mt-3 text-2xl font-bold text-white sm:text-3xl">
                    콘텐츠 아이디어 및 초고
                  </h2>
                  <p className="mt-2 max-w-2xl text-sm leading-relaxed text-blue-100">
                    강의안, 기고 칼럼, 연구 에세이 아이디어를 기록하고 초고를 다듬는 노트입니다.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {isAdmin && (
                    <>
                      {/* 관리자 전용 Gemini API 키 설정 버튼 */}
                      <button
                        type="button"
                        onClick={() => setApiKeyModalOpen(true)}
                        className="inline-flex items-center gap-2 rounded-xl border border-blue-400/50 bg-blue-950/70 px-3.5 py-2.5 text-xs font-bold text-blue-100 transition hover:border-yellow-300 hover:bg-blue-950 sm:text-sm"
                      >
                        <KeyRound className="h-4 w-4 text-yellow-300" />
                        🔑 Gemini API 키 설정
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                            geminiApiKey
                              ? 'bg-emerald-400/20 text-emerald-200'
                              : 'bg-yellow-300/20 text-yellow-200'
                          }`}
                        >
                          {geminiApiKey ? '✅ 연결됨' : '⚠️ 미등록'}
                        </span>
                      </button>

                      {/* 관리자 전용 AI 초고/아이디어 생성 버튼 */}
                      <button
                        type="button"
                        onClick={() => setAiDraftModalOpen(true)}
                        className="inline-flex items-center gap-2 rounded-xl bg-yellow-300 px-4 py-2.5 text-sm font-bold text-blue-950 shadow-sm transition hover:bg-yellow-200"
                      >
                        <Sparkles className="h-4 w-4" />
                        ✨ AI로 새 초고/아이디어 만들기
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setEditingIdea(null);
                          setIdeaModalOpen(true);
                        }}
                        className="inline-flex items-center gap-2 rounded-xl border border-blue-300/50 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20"
                      >
                        <Plus className="h-4 w-4" />
                        직접 작성
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* 분류 필터 */}
            <div className="mb-6 flex flex-wrap gap-2">
              {['전체', '칼럼', '강의안', '연구 에세이', '특강 기획'].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setIdeaCategoryFilter(cat)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    ideaCategoryFilter === cat
                      ? 'bg-blue-800 text-yellow-300 shadow-2xs'
                      : 'border border-blue-200 bg-white text-blue-900 hover:border-yellow-400 hover:bg-yellow-50'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* 좌측 목록 + 우측 에디토리얼 상세 보기 */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="space-y-3 lg:col-span-5">
                {filteredIdeas.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-blue-300 bg-white p-10 text-center text-sm text-slate-500">
                    등록된 아이디어가 없습니다.
                  </div>
                ) : (
                  filteredIdeas.map((idea) => {
                    const isSelected = selectedIdea?.id === idea.id;
                    return (
                      <button
                        key={idea.id}
                        type="button"
                        onClick={() => setSelectedIdeaId(idea.id)}
                        className={`w-full rounded-2xl border p-5 text-left transition ${
                          isSelected
                            ? 'border-blue-700 bg-white shadow-sm ring-2 ring-yellow-300/80'
                            : 'border-blue-100 bg-white/90 hover:border-blue-300 hover:bg-white'
                        }`}
                      >
                        <div className="mb-2 flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-blue-700">
                            {idea.category}
                          </span>
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${statusBadgeStyle(
                              idea.status
                            )}`}
                          >
                            {idea.status}
                          </span>
                        </div>
                        <h3 className="font-editorial text-base leading-snug font-bold text-blue-950">
                          {idea.title}
                        </h3>
                        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-500">
                          {idea.content}
                        </p>
                        <div className="mt-3 text-[11px] text-slate-400">
                          최근 수정: {idea.updatedAt}
                        </div>
                      </button>
                    );
                  })
                )}
              </div>

              <div className="lg:col-span-7">
                {selectedIdea ? (
                  <article className="overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-2xs">
                    <div className="h-1.5 w-full bg-gradient-to-r from-blue-700 to-yellow-400" />
                    <div className="p-6 sm:p-8">
                      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-blue-100 pb-4">
                        <div className="flex items-center gap-2">
                          <span className="rounded-md bg-blue-100 px-2.5 py-1 text-xs font-bold text-blue-900">
                            {selectedIdea.category}
                          </span>
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusBadgeStyle(
                              selectedIdea.status
                            )}`}
                          >
                            {selectedIdea.status}
                          </span>
                          <span className="text-xs text-slate-400">
                            {selectedIdea.updatedAt}
                          </span>
                        </div>

                        {isAdmin && (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingIdea(selectedIdea);
                                setIdeaModalOpen(true);
                              }}
                              className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-900 transition hover:bg-yellow-200"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              편집
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteIdea(selectedIdea.id)}
                              className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              삭제
                            </button>
                          </div>
                        )}
                      </div>

                      <h3 className="font-editorial text-xl leading-snug font-bold text-blue-950 sm:text-2xl">
                        {selectedIdea.title}
                      </h3>

                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {selectedIdea.tags?.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-md bg-yellow-50 px-2 py-0.5 text-xs font-medium text-blue-900 ring-1 ring-yellow-200"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>

                      <div className="mt-6 rounded-xl border border-blue-100 bg-[#F8FAFE] p-5 text-sm leading-7 whitespace-pre-line text-slate-800">
                        {selectedIdea.content || '작성된 초고 내용이 없습니다.'}
                      </div>
                    </div>
                  </article>
                ) : (
                  <div className="flex h-full min-h-[280px] items-center justify-center rounded-2xl border border-dashed border-blue-300 bg-white p-8 text-sm text-slate-500">
                    왼쪽 목록에서 아이디어를 선택하거나 새 초고를 작성해 보세요.
                  </div>
                )}
              </div>
            </div>
          </section>
        )}
      </main>

      {/* 푸터 */}
      <footer className="mt-12 border-t border-blue-100 bg-white py-6 text-center text-xs font-medium text-blue-900/60">
        교육학 연구 아카이브 &amp; 아이디어 노트 · Built with Vite + React + Tailwind CSS
      </footer>

      {/* 모달들 */}
      <ResearchModal
        isOpen={researchModalOpen}
        initialData={editingResearch}
        onClose={() => {
          setResearchModalOpen(false);
          setEditingResearch(null);
        }}
        onSave={handleSaveResearch}
      />

      <IdeaModal
        isOpen={ideaModalOpen}
        initialData={editingIdea}
        onClose={() => {
          setIdeaModalOpen(false);
          setEditingIdea(null);
        }}
        onSave={handleSaveIdea}
      />

      {isAdmin && (
        <>
          <ApiKeyModal
            isOpen={apiKeyModalOpen}
            apiKey={geminiApiKey}
            onClose={() => setApiKeyModalOpen(false)}
            onSaveKey={handleSaveApiKey}
            onDeleteKey={handleDeleteApiKey}
          />

          <AiDraftModal
            isOpen={aiDraftModalOpen}
            apiKey={geminiApiKey}
            researchItems={researchItems}
            onClose={() => setAiDraftModalOpen(false)}
            onSaveDraft={handleSaveIdea}
            onOpenApiKeySettings={() => setApiKeyModalOpen(true)}
          />
        </>
      )}
    </div>
  );
}
