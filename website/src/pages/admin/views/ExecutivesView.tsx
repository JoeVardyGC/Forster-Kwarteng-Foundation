import React, { useState, useRef } from 'react';
import { useData } from '../../../context/DataContext';
import { uploadImageToStorage } from '../../../lib/firebase';
import type { Executive } from '../../../types';
import {
  Users,
  Plus,
  Trash2,
  Edit,
  Upload,
  ArrowUp,
  ArrowDown,
  AlertCircle,
  Loader2,
  UserCircle2,
} from 'lucide-react';

type Draft = Omit<Executive, 'id'> & { id?: string };

const EMPTY_DRAFT: Draft = { name: '', portfolio: '', image: '' };

type Variant = 'executives' | 'advisory';

const COPY: Record<
  Variant,
  {
    eyebrow: string;
    title: string;
    singular: string;
    plural: string;
    description: string;
    roleLabel: string;
    rolePlaceholder: string;
    namePlaceholder: string;
    uploadFolder: string;
  }
> = {
  executives: {
    eyebrow: 'Stewardship & Leadership',
    title: 'Executive Team',
    singular: 'Executive',
    plural: 'executives',
    description:
      'Executives appear on the About page right after the Founder, in the order shown below. Use the arrows (or drag a row) to choose who comes first.',
    roleLabel: 'Portfolio',
    rolePlaceholder: 'e.g. Director of Programmes',
    namePlaceholder: 'e.g. Mrs. Abena Owusu',
    uploadFolder: 'executives',
  },
  advisory: {
    eyebrow: 'Governance & Counsel',
    title: 'Advisory Board',
    singular: 'Advisor',
    plural: 'advisors',
    description:
      'Advisory Board members appear on the About page right after the Executives, in the order shown below. Use the arrows (or drag a row) to choose who comes first.',
    roleLabel: 'Title / Expertise',
    rolePlaceholder: 'e.g. Board Chair, Education Policy',
    namePlaceholder: 'e.g. Prof. Kwame Mensah',
    uploadFolder: 'advisory_board',
  },
};

export const ExecutivesView: React.FC<{ variant?: Variant }> = ({ variant = 'executives' }) => {
  const data = useData();
  const copy = COPY[variant];
  const isAdvisory = variant === 'advisory';
  const executives = isAdvisory ? data.advisoryBoard : data.executives;
  const addExecutive = isAdvisory ? data.addAdvisor : data.addExecutive;
  const updateExecutive = isAdvisory ? data.updateAdvisor : data.updateExecutive;
  const deleteExecutive = isAdvisory ? data.deleteAdvisor : data.deleteExecutive;
  const reorderExecutives = isAdvisory ? data.reorderAdvisoryBoard : data.reorderExecutives;

  const [draft, setDraft] = useState<Draft | null>(null);
  const [toDelete, setToDelete] = useState<Executive | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [formError, setFormError] = useState('');
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const openCreate = () => {
    setDraft({ ...EMPTY_DRAFT });
    setFormError('');
  };

  const openEdit = (exec: Executive) => {
    setDraft({ ...exec });
    setFormError('');
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft) return;
    if (!draft.name.trim() || !draft.portfolio.trim()) {
      setFormError(`Name and ${copy.roleLabel.toLowerCase()} are required.`);
      return;
    }
    if (!draft.image) {
      setFormError(`Please upload a picture of the ${copy.singular.toLowerCase()}.`);
      return;
    }
    const payload = {
      name: draft.name.trim(),
      portfolio: draft.portfolio.trim(),
      image: draft.image,
    };
    if (draft.id) {
      updateExecutive(draft.id, payload);
    } else {
      addExecutive(payload);
    }
    setDraft(null);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setIsUploading(true);
    uploadImageToStorage(file, copy.uploadFolder)
      .then((url) => setDraft((prev) => (prev ? { ...prev, image: url } : prev)))
      .catch(() => setFormError('Image upload failed. Please try another picture.'))
      .finally(() => setIsUploading(false));
  };

  const move = (from: number, to: number) => {
    if (to < 0 || to >= executives.length || from === to) return;
    const list = [...executives];
    const [item] = list.splice(from, 1);
    list.splice(to, 0, item);
    reorderExecutives(list);
  };

  return (
    <div className="space-y-8">
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#000080]">
            <Users className="w-4 h-4 text-[#F5BD02]" />
            {copy.eyebrow}
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-1 font-['Outfit']">
            {copy.title} ({executives.length})
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-xl">{copy.description}</p>
        </div>

        <button
          onClick={openCreate}
          className="px-4 py-2.5 rounded-xl bg-[#000080] hover:bg-[#00006a] text-white font-bold text-xs shadow-md transition-all cursor-pointer flex items-center gap-2"
        >
          <Plus className="w-4 h-4 text-[#F5BD02]" />
          <span>Add {copy.singular}</span>
        </button>
      </div>

      {/* 2. Ordered list */}
      {executives.length === 0 ? (
        <div className="bg-white p-10 rounded-2xl border border-dashed border-slate-300 text-center">
          <UserCircle2 className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="text-sm font-bold text-slate-700 mt-3">No {copy.plural} added yet</p>
          <p className="text-xs text-slate-500 mt-1">
            Click “Add {copy.singular}” to add a name, {copy.roleLabel.toLowerCase()} and picture.
          </p>
        </div>
      ) : (
        <ol className="space-y-3">
          {executives.map((exec, idx) => (
            <li
              key={exec.id}
              draggable
              onDragStart={() => setDragIndex(idx)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (dragIndex !== null) move(dragIndex, idx);
                setDragIndex(null);
              }}
              onDragEnd={() => setDragIndex(null)}
              className={`bg-white rounded-2xl border shadow-2xs p-3 sm:p-4 flex items-center gap-3 sm:gap-4 transition-all ${
                dragIndex === idx ? 'opacity-50 border-[#000080]' : 'border-slate-200 hover:shadow-md'
              }`}
            >
              <span className="w-8 h-8 rounded-full bg-[#000080] text-amber-300 text-xs font-black flex items-center justify-center shrink-0">
                {idx + 1}
              </span>
              <img
                src={exec.image}
                alt={exec.name}
                className="w-14 h-16 sm:w-16 sm:h-20 rounded-xl object-cover object-top border border-slate-200 shrink-0 bg-slate-100"
              />
              <div className="min-w-0 flex-1">
                <h3 className="text-sm sm:text-base font-bold text-slate-900 truncate font-['Outfit']">
                  {exec.name}
                </h3>
                <p className="text-xs font-semibold text-[#000080] truncate">{exec.portfolio}</p>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={() => move(idx, idx - 1)}
                  disabled={idx === 0}
                  title="Move up"
                  className="p-2 rounded-lg text-slate-500 hover:text-[#000080] hover:bg-blue-50 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                >
                  <ArrowUp className="w-4 h-4" />
                </button>
                <button
                  onClick={() => move(idx, idx + 1)}
                  disabled={idx === executives.length - 1}
                  title="Move down"
                  className="p-2 rounded-lg text-slate-500 hover:text-[#000080] hover:bg-blue-50 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                >
                  <ArrowDown className="w-4 h-4" />
                </button>
                <button
                  onClick={() => openEdit(exec)}
                  title="Edit"
                  className="p-2 rounded-lg text-slate-500 hover:text-[#000080] hover:bg-blue-50 cursor-pointer"
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setToDelete(exec)}
                  title="Remove"
                  className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </li>
          ))}
        </ol>
      )}

      {/* 3. MODAL: ADD / EDIT */}
      {draft && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-slate-100 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="text-lg font-bold text-slate-900 font-['Outfit']">
                {draft.id ? `Edit ${copy.singular}` : `Add ${copy.singular}`}
              </h3>
              <button
                onClick={() => setDraft(null)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder={copy.namePlaceholder}
                  value={draft.name}
                  onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#000080] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">{copy.roleLabel} *</label>
                <input
                  type="text"
                  required
                  placeholder={copy.rolePlaceholder}
                  value={draft.portfolio}
                  onChange={(e) => setDraft({ ...draft, portfolio: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-[#000080] outline-none"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-700">Picture *</label>
                <div className="flex items-center gap-4">
                  <div className="w-20 h-24 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 flex items-center justify-center shrink-0">
                    {draft.image ? (
                      <img src={draft.image} alt="Preview" className="w-full h-full object-cover object-top" />
                    ) : (
                      <UserCircle2 className="w-8 h-8 text-slate-300" />
                    )}
                  </div>
                  <div className="space-y-1">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={isUploading}
                      onClick={() => fileInputRef.current?.click()}
                      className="px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50 flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                    >
                      {isUploading ? (
                        <Loader2 className="w-3.5 h-3.5 text-[#000080] animate-spin" />
                      ) : (
                        <Upload className="w-3.5 h-3.5 text-[#000080]" />
                      )}
                      <span>{isUploading ? 'Uploading…' : draft.image ? 'Change Picture' : 'Upload Picture'}</span>
                    </button>
                    <p className="text-[10px] text-slate-400">Portrait photos (4:5) look best.</p>
                  </div>
                </div>
              </div>

              {formError && (
                <div className="flex items-center gap-2 text-xs text-red-600 bg-red-50 border border-red-100 rounded-xl px-3 py-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setDraft(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUploading}
                  className="px-5 py-2 rounded-xl bg-[#000080] text-white text-xs font-bold hover:bg-[#00006a] cursor-pointer shadow-md disabled:opacity-60"
                >
                  Save {copy.singular}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 4. MODAL: DELETE */}
      {toDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-slate-100 text-center">
            <div className="w-14 h-14 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="w-7 h-7" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 font-['Outfit']">Remove {copy.singular}?</h3>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              <strong className="text-slate-800">{toDelete.name}</strong> will no longer appear on the About page.
            </p>
            <div className="mt-6 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setToDelete(null)}
                className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteExecutive(toDelete.id);
                  setToDelete(null);
                }}
                className="flex-1 px-4 py-2.5 rounded-xl bg-red-600 text-white text-xs font-bold hover:bg-red-700 cursor-pointer shadow-md"
              >
                Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
