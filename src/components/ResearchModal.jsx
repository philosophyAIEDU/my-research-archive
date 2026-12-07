import { useEffect, useState } from 'react';
import { X } from 'lucide-react';

const EMPTY_FORM = {
  title: '',
  source: '',
  category: '학술논문',
  summary: '',
  tags: '',
  url: '',
};

export default function ResearchModal({ isOpen, initialData, onClose, onSave }) {
  const [form, setForm] = useState(EMPTY_FORM);

  useEffect(() => {
    if (initialData) {
      setForm({
        title: initialData.title || '',
        source: initialData.source || '',
        category: initialData.category || '학술논문',
        summary: initialData.summary || '',
        tags: Array.isArray(initialData.tags) ? initialData.tags.join(', ') : '',
        url: initialData.url || '',
      });
    } else {
      setForm(EMPTY_FORM);
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;

    const parsedTags = form.tags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    onSave({
      id: initialData?.id || `res-${Date.now()}`,
      title: form.title.trim(),
      source: form.source.trim() || '연구 자료 · 2026',
      category: form.category,
      summary: form.summary.trim(),
      tags: parsedTags.length > 0 ? parsedTags : ['연구자료'],
      url: form.url.trim(),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-blue-950/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-blue-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-blue-100 bg-blue-900 px-6 py-4">
          <h3 className="font-editorial text-lg font-bold text-yellow-300">
            {initialData ? '연구 자료 수정' : '새 연구 자료 추가'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-blue-200 transition hover:bg-blue-800 hover:text-white"
            aria-label="닫기"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-6 py-5">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-stone-700">
              제목 <span className="text-rose-600">*</span>
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="예: 생성형 AI 시대 대학 교양 교육의 방향"
              className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-stone-800 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-stone-700">
                발행연도 / 학술지·출처
              </label>
              <input
                type="text"
                value={form.source}
                onChange={(e) => setForm({ ...form, source: e.target.value })}
                placeholder="예: 교육철학연구 · 2026"
                className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-stone-800 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-stone-700">
                분류
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm focus:border-stone-800 focus:outline-none"
              >
                <option value="학술논문">학술논문</option>
                <option value="강의자료">강의자료</option>
                <option value="연구보고서">연구보고서</option>
                <option value="발표자료">발표자료</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-stone-700">
              핵심 요약
            </label>
            <textarea
              rows={3}
              value={form.summary}
              onChange={(e) => setForm({ ...form, summary: e.target.value })}
              placeholder="연구의 핵심 내용이나 자료 소개를 간략히 적어주세요."
              className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm leading-relaxed focus:border-stone-800 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-stone-700">
              키워드 태그 (쉼표로 구분)
            </label>
            <input
              type="text"
              value={form.tags}
              onChange={(e) => setForm({ ...form, tags: e.target.value })}
              placeholder="예: AI교육, 비판적사고, 고등교육"
              className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-stone-800 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-stone-700">
              외부 자료 / 논문 URL (Google Drive, KCI, DOI 등)
            </label>
            <input
              type="url"
              value={form.url}
              onChange={(e) => setForm({ ...form, url: e.target.value })}
              placeholder="https://drive.google.com/..."
              className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-stone-800 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 border-t border-blue-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-blue-200 px-4 py-2 text-sm font-medium text-blue-900 transition hover:bg-blue-50"
            >
              취소
            </button>
            <button
              type="submit"
              className="rounded-xl bg-blue-800 px-5 py-2 text-sm font-bold text-yellow-300 transition hover:bg-blue-700"
            >
              {initialData ? '수정 저장' : '자료 등록'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
