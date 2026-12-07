import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  ExternalLink,
  FileText,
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

const RESEARCH_STORAGE_KEY = 'edu_research_archive_v1';
const IDEA_STORAGE_KEY = 'edu_content_ideas_v1';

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
    if (status === '완성') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (status === '초고 작성중') return 'bg-amber-50 text-amber-800 border-amber-200';
    return 'bg-stone-100 text-stone-600 border-stone-200';
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-stone-900">
      {/* 상단 에디토리얼 헤더 */}
      <header className="sticky top-0 z-30 border-b border-stone-200/90 bg-[#FAF8F5]/95 backdrop-blur-sm">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col gap-4 py-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-stone-900 text-amber-100 shadow-xs">
                <BookOpen className="h-5 w-5" />
              </div>
              <div>
                <h1 className="font-editorial text-lg font-bold tracking-tight text-stone-900 sm:text-xl">
                  교육학 연구 아카이브 &amp; 아이디어 노트
                </h1>
                <p className="text-xs text-stone-500">
                  Education Research Archive &amp; Editorial Workspace
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 md:justify-end">
              {/* 탭 전환 메뉴 */}
              <nav className="flex rounded-xl border border-stone-200 bg-white p-1 shadow-2xs">
                <button
                  type="button"
                  onClick={() => setActiveTab('research')}
                  className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-medium transition ${
                    activeTab === 'research'
                      ? 'bg-stone-900 text-white'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  <FileText className="h-4 w-4" />
                  연구 아카이브
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('ideas')}
                  className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-medium transition ${
                    activeTab === 'ideas'
                      ? 'bg-stone-900 text-white'
                      : 'text-stone-600 hover:text-stone-900'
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
                className={`flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
                  isAdmin
                    ? 'border-amber-300 bg-amber-100/80 text-amber-950 shadow-2xs'
                    : 'border-stone-300 bg-white text-stone-700 hover:bg-stone-100'
                }`}
              >
                {isAdmin ? (
                  <>
                    <Unlock className="h-4 w-4 text-amber-700" />
                    관리자 모드 ON (데모)
                  </>
                ) : (
                  <>
                    <Lock className="h-4 w-4 text-stone-500" />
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
        <div className="border-b border-amber-200 bg-amber-50/90">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-2 text-xs text-amber-900 sm:px-6">
            <span>
              <strong>데모 관리자 모드</strong>가 활성화되었습니다. 자료 추가·수정·삭제 내용은 현재 브라우저에 임시 저장됩니다. (3교시에 Firebase DB와 연결됩니다)
            </span>
          </div>
        </div>
      )}

      {/* 메인 콘텐츠 */}
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        {activeTab === 'research' ? (
          <section>
            {/* 에디토리얼 인트로 + 추가 버튼 */}
            <div className="mb-8 flex flex-col justify-between gap-4 border-b border-stone-200 pb-6 sm:flex-row sm:items-end">
              <div>
                <p className="mb-1 text-xs font-semibold tracking-widest text-amber-800 uppercase">
                  Research Archive
                </p>
                <h2 className="font-editorial text-2xl font-bold text-stone-900 sm:text-3xl">
                  연구 자료 아카이브
                </h2>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-stone-600">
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
                  className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-stone-900 px-4 py-2.5 text-sm font-medium text-white shadow-xs transition hover:bg-stone-700"
                >
                  <Plus className="h-4 w-4" />
                  새 연구 자료 추가
                </button>
              )}
            </div>

            {/* 검색창 및 태그 필터 */}
            <div className="mb-6 space-y-4">
              <div className="relative max-w-md">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="논문 제목, 요약, 키워드로 검색..."
                  className="w-full rounded-xl border border-stone-300 bg-white py-2.5 pr-4 pl-10 text-sm text-stone-800 placeholder:text-stone-400 focus:border-stone-800 focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="mr-1 inline-flex items-center gap-1 text-xs font-medium text-stone-500">
                  <Tag className="h-3.5 w-3.5" />
                  키워드:
                </span>
                {allTags.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setSelectedTag(tag)}
                    className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                      selectedTag === tag
                        ? 'bg-stone-900 text-white'
                        : 'border border-stone-200 bg-white text-stone-600 hover:border-stone-400 hover:text-stone-900'
                    }`}
                  >
                    {tag === '전체' ? '전체 보기' : `#${tag}`}
                  </button>
                ))}
              </div>
            </div>

            {/* 연구 자료 리스트 */}
            {filteredResearch.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-stone-300 bg-white py-16 text-center">
                <p className="text-sm text-stone-500">
                  조건에 맞는 연구 자료가 없습니다.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {filteredResearch.map((item) => (
                  <article
                    key={item.id}
                    className="group flex flex-col justify-between rounded-2xl border border-stone-200/90 bg-white p-6 shadow-2xs transition hover:border-stone-300 hover:shadow-md"
                  >
                    <div>
                      <div className="mb-3 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs">
                          <span className="rounded-md bg-stone-100 px-2 py-0.5 font-semibold text-stone-700">
                            {item.category}
                          </span>
                          <span className="text-stone-500">{item.source}</span>
                        </div>

                        {isAdmin && (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingResearch(item);
                                setResearchModalOpen(true);
                              }}
                              className="rounded-lg p-1.5 text-stone-400 transition hover:bg-stone-100 hover:text-stone-800"
                              title="수정"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteResearch(item.id)}
                              className="rounded-lg p-1.5 text-stone-400 transition hover:bg-rose-50 hover:text-rose-600"
                              title="삭제"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        )}
                      </div>

                      <h3 className="font-editorial text-lg leading-snug font-bold text-stone-900">
                        {item.title}
                      </h3>

                      <p className="mt-3 text-sm leading-relaxed text-stone-600">
                        {item.summary}
                      </p>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 pt-4">
                      <div className="flex flex-wrap gap-1.5">
                        {item.tags?.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-md bg-[#FAF8F5] px-2 py-0.5 text-xs text-stone-600"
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
                          className="inline-flex items-center gap-1 text-xs font-semibold text-amber-800 transition hover:text-amber-950"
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
            {/* 콘텐츠 아이디어 헤더 */}
            <div className="mb-8 flex flex-col justify-between gap-4 border-b border-stone-200 pb-6 lg:flex-row lg:items-end">
              <div>
                <p className="mb-1 text-xs font-semibold tracking-widest text-amber-800 uppercase">
                  Editorial Notes &amp; Drafts
                </p>
                <h2 className="font-editorial text-2xl font-bold text-stone-900 sm:text-3xl">
                  콘텐츠 아이디어 및 초고
                </h2>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-stone-600">
                  강의안, 기고 칼럼, 연구 에세이 아이디어를 기록하고 초고를 다듬는 노트입니다.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {/* 4교시 오픈 예정 비활성화 버튼 */}
                <button
                  type="button"
                  disabled
                  title="4교시에 Gemini 3.5 Flash Lite API와 연결될 예정입니다."
                  className="inline-flex cursor-not-allowed items-center gap-2 rounded-xl border border-stone-200 bg-stone-100 px-4 py-2.5 text-sm font-medium text-stone-400"
                >
                  <Sparkles className="h-4 w-4" />
                  ✨ AI 초고 생성 (4교시 오픈 예정)
                </button>

                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingIdea(null);
                      setIdeaModalOpen(true);
                    }}
                    className="inline-flex items-center gap-2 rounded-xl bg-stone-900 px-4 py-2.5 text-sm font-medium text-white shadow-xs transition hover:bg-stone-700"
                  >
                    <Plus className="h-4 w-4" />
                    새 아이디어 작성
                  </button>
                )}
              </div>
            </div>

            {/* 분류 필터 */}
            <div className="mb-6 flex flex-wrap gap-2">
              {['전체', '칼럼', '강의안', '연구 에세이', '특강 기획'].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setIdeaCategoryFilter(cat)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                    ideaCategoryFilter === cat
                      ? 'bg-stone-900 text-white'
                      : 'border border-stone-200 bg-white text-stone-600 hover:border-stone-400'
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
                  <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center text-sm text-stone-500">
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
                            ? 'border-stone-900 bg-white shadow-sm'
                            : 'border-stone-200 bg-white/80 hover:border-stone-300 hover:bg-white'
                        }`}
                      >
                        <div className="mb-2 flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-amber-800">
                            {idea.category}
                          </span>
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${statusBadgeStyle(
                              idea.status
                            )}`}
                          >
                            {idea.status}
                          </span>
                        </div>
                        <h3 className="font-editorial text-base leading-snug font-bold text-stone-900">
                          {idea.title}
                        </h3>
                        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-stone-500">
                          {idea.content}
                        </p>
                        <div className="mt-3 text-[11px] text-stone-400">
                          최근 수정: {idea.updatedAt}
                        </div>
                      </button>
                    );
                  })
                )}
              </div>

              <div className="lg:col-span-7">
                {selectedIdea ? (
                  <article className="rounded-2xl border border-stone-200 bg-white p-6 shadow-2xs sm:p-8">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 pb-4">
                      <div className="flex items-center gap-2">
                        <span className="rounded-md bg-stone-100 px-2.5 py-1 text-xs font-semibold text-stone-700">
                          {selectedIdea.category}
                        </span>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusBadgeStyle(
                            selectedIdea.status
                          )}`}
                        >
                          {selectedIdea.status}
                        </span>
                        <span className="text-xs text-stone-400">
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
                            className="inline-flex items-center gap-1 rounded-lg border border-stone-200 px-3 py-1.5 text-xs font-medium text-stone-700 transition hover:bg-stone-50"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            편집
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteIdea(selectedIdea.id)}
                            className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-medium text-rose-600 transition hover:bg-rose-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            삭제
                          </button>
                        </div>
                      )}
                    </div>

                    <h3 className="font-editorial text-xl leading-snug font-bold text-stone-900 sm:text-2xl">
                      {selectedIdea.title}
                    </h3>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {selectedIdea.tags?.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md bg-[#FAF8F5] px-2 py-0.5 text-xs text-stone-600"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>

                    <div className="mt-6 rounded-xl bg-[#FAF8F5] p-5 text-sm leading-7 whitespace-pre-line text-stone-800">
                      {selectedIdea.content || '작성된 초고 내용이 없습니다.'}
                    </div>
                  </article>
                ) : (
                  <div className="flex h-full min-h-[280px] items-center justify-center rounded-2xl border border-dashed border-stone-300 bg-white p-8 text-sm text-stone-500">
                    왼쪽 목록에서 아이디어를 선택하거나 새 초고를 작성해 보세요.
                  </div>
                )}
              </div>
            </div>
          </section>
        )}
      </main>

      {/* 푸터 */}
      <footer className="mt-12 border-t border-stone-200 bg-white/60 py-6 text-center text-xs text-stone-500">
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
    </div>
  );
}
