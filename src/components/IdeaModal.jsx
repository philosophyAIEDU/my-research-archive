import { useEffect, useState } from 'react';
import { X } from 'lucide-react';

const EMPTY_FORM = {
  title: '',
  category: '칼럼',
  status: '아이디어',
  tags: '',
  content: '',
};

export default function IdeaModal({ isOpen, initialData, onClose, onSave }) {
  const [form, setForm] = useState(EMPTY_FORM);

  useEffect(() => {
    if (initialData) {
      setForm({
        title: initialData.title || '',
        category: initialData.category || '칼럼',
        status: initialData.status || '아이디어',
        tags: Array.isArray(initialData.tags) ? initialData.tags.join(', ') : '',
        content: initialData.content || '',
      });
    } else {
      setForm(EMPTY_FORM);
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;

    const today = new Date().toISOString().slice(0, 10);
    const parsedTags = form.tags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    onSave({
      id: initialData?.id || `idea-${Date.now()}`,
      title: form.title.trim(),
      category: form.category,
      status: form.status,
      updatedAt: today,
      tags: parsedTags.length > 0 ? parsedTags : ['아이디어'],
      content: form.content.trim(),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-blue-950/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-blue-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-blue-100 bg-blue-900 px-6 py-4">
          <h3 className="font-editorial text-lg font-bold text-yellow-300">
            {initialData ? '아이디어 / 초고 수정' : '새 아이디어 / 초고 작성'}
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
              placeholder="예: [칼럼 초고] AI 시대의 질문 교육"
              className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-stone-800 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-stone-700">
                유형
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm focus:border-stone-800 focus:outline-none"
              >
                <option value="칼럼">칼럼</option>
                <option value="강의안">강의안</option>
                <option value="연구 에세이">연구 에세이</option>
                <option value="특강 기획">특강 기획</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-stone-700">
                진행 상태
              </label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm focus:border-stone-800 focus:outline-none"
              >
                <option value="아이디어">아이디어</option>
                <option value="초고 작성중">초고 작성중</option>
                <option value="완성">완성</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-stone-700">
              태그 (쉼표로 구분)
            </label>
            <input
              type="text"
              value={form.tags}
              onChange={(e) => setForm({ ...form, tags: e.target.value })}
              placeholder="예: AI교육, 칼럼, 질문수업"
              className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-stone-800 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-stone-700">
              본문 / 초고 내용
            </label>
            <textarea
              rows={8}
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              placeholder="아이디어 메모나 글 초고를 자유롭게 작성해 보세요."
              className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm leading-relaxed focus:border-stone-800 focus:outline-none"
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
              {initialData ? '수정 저장' : '초고 저장'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
