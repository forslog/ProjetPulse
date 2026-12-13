import React, { useState } from 'react';
import { X, Plus, Trash2, Search, RotateCcw } from 'lucide-react';
import {
  StaffEntity,
  StaffCategory,
  buildStandard08h16hActivity,
  buildGuard16hActivity,
  buildHygiene12hActivity,
} from '../db/objectboxEngine';
import { TranslationDictionary } from '../i18n/translations';

interface StaffManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  staffList: StaffEntity[];
  t: TranslationDictionary;
  onAddStaff: (entity: Omit<StaffEntity, 'id'>) => void;
  onUpdateStaffField: <K extends keyof StaffEntity>(id: number, field: K, value: StaffEntity[K]) => void;
  onDeleteStaff: (id: number) => void;
  onResetActivityCycle: (id: number, cycleType: 'workday' | 'guard' | 'hygiene', team?: string) => void;
}

export const StaffManagerModal: React.FC<StaffManagerModalProps> = ({
  isOpen,
  onClose,
  staffList,
  t,
  onAddStaff,
  onUpdateStaffField,
  onDeleteStaff,
  onResetActivityCycle,
}) => {
  const [filterCat, setFilterCat] = useState<StaffCategory | 'all'>('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Form for adding new staff
  const [newFullName, setNewFullName] = useState('');
  const [newCat, setNewCat] = useState<StaffCategory>('paramedical_day');
  const [newRole, setNewRole] = useState('ATS');
  const [newGrade, setNewGrade] = useState('ATS');
  const [newTeam, setNewTeam] = useState('A');

  if (!isOpen) return null;

  const filteredStaff = staffList.filter((s) => {
    if (filterCat !== 'all' && s.category !== filterCat) return false;
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      return (
        s.fullName.toLowerCase().includes(q) ||
        s.rolePortrait.toLowerCase().includes(q) ||
        s.gradeLandscape.toLowerCase().includes(q) ||
        s.teamGroup.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFullName.trim()) return;

    let dailyAct = buildStandard08h16hActivity();
    let horaireBlock = '08h-16h';

    if (newCat === 'medical') {
      horaireBlock = '08h-16h';
      dailyAct = buildStandard08h16hActivity();
    } else if (newCat === 'paramedical_day') {
      horaireBlock = '08h-16h';
      dailyAct = buildStandard08h16hActivity();
    } else if (newCat === 'paramedical_guard') {
      horaireBlock = '16h';
      dailyAct = buildGuard16hActivity(newTeam || 'A');
    } else if (newCat === 'hygiene') {
      horaireBlock = '12h';
      dailyAct = buildHygiene12hActivity(false);
    }

    onAddStaff({
      fullName: newFullName.trim(),
      category: newCat,
      rolePortrait: newRole.trim() || 'Agent',
      gradeLandscape: newGrade.trim() || 'Agent',
      obsPortrait: '',
      horaireBlock,
      teamGroup: newCat === 'paramedical_guard' ? newTeam : '',
      portraitOrder: staffList.length + 1,
      landscapeOrder: staffList.length + 1,
      weeklySchedule: {
        dimanche: 'SERVICE',
        lundi: 'SERVICE',
        mardi: 'SERVICE',
        mercredi: 'SERVICE',
        jeudi: 'SERVICE',
      },
      dailyActivity: dailyAct,
    });

    setNewFullName('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs no-print">
      <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-900 text-white">
          <div>
            <h2 className="text-lg font-bold">{t.navStaffManager}</h2>
            <p className="text-xs text-slate-300">
              Gestion de l'effectif hospitalier – Service de Rhumatologie ({staffList.length} membres)
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Quick Add Form */}
          <form
            onSubmit={handleCreate}
            className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-3"
          >
            <div className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              {t.addStaffMember}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  {t.staffFullName}
                </label>
                <input
                  type="text"
                  required
                  placeholder="ex: Dr. Benali Amina"
                  value={newFullName}
                  onChange={(e) => setNewFullName(e.target.value)}
                  className="w-full text-xs px-2.5 py-1.5 border border-slate-300 rounded focus:ring-2 focus:ring-slate-900 outline-none bg-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  {t.staffCategory}
                </label>
                <select
                  value={newCat}
                  onChange={(e) => setNewCat(e.target.value as StaffCategory)}
                  className="w-full text-xs px-2.5 py-1.5 border border-slate-300 rounded focus:ring-2 focus:ring-slate-900 outline-none bg-white"
                >
                  <option value="medical">{t.catMedical}</option>
                  <option value="paramedical_day">{t.catParamedicalDay}</option>
                  <option value="paramedical_guard">{t.catParamedicalGuard}</option>
                  <option value="hygiene">{t.catHygiene}</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  {t.staffFunctionTitle}
                </label>
                <input
                  type="text"
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value)}
                  className="w-full text-xs px-2.5 py-1.5 border border-slate-300 rounded focus:ring-2 focus:ring-slate-900 outline-none bg-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  {t.staffGradeShort}
                </label>
                <input
                  type="text"
                  value={newGrade}
                  onChange={(e) => setNewGrade(e.target.value)}
                  className="w-full text-xs px-2.5 py-1.5 border border-slate-300 rounded focus:ring-2 focus:ring-slate-900 outline-none bg-white"
                />
              </div>

              {newCat === 'paramedical_guard' ? (
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    {t.staffTeamGroup}
                  </label>
                  <select
                    value={newTeam}
                    onChange={(e) => setNewTeam(e.target.value)}
                    className="w-full text-xs px-2.5 py-1.5 border border-slate-300 rounded focus:ring-2 focus:ring-slate-900 outline-none bg-white"
                  >
                    <option value="A">Groupe A</option>
                    <option value="B">Groupe B</option>
                    <option value="C">Groupe C</option>
                    <option value="D">Groupe D</option>
                    <option value="E">Groupe E</option>
                  </select>
                </div>
              ) : (
                <div className="flex items-end">
                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold px-3 py-1.5 rounded transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Ajouter</span>
                  </button>
                </div>
              )}
            </div>
            {newCat === 'paramedical_guard' && (
              <div className="flex justify-end pt-1">
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold px-4 py-1.5 rounded transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Ajouter au tableau</span>
                </button>
              </div>
            )}
          </form>

          {/* Filters & Search */}
          <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
            <div className="flex flex-wrap gap-1.5">
              {[
                { key: 'all', label: 'Tous' },
                { key: 'medical', label: t.catMedical },
                { key: 'paramedical_day', label: t.catParamedicalDay },
                { key: 'paramedical_guard', label: t.catParamedicalGuard },
                { key: 'hygiene', label: t.catHygiene },
              ].map((c) => (
                <button
                  key={c.key}
                  onClick={() => setFilterCat(c.key as any)}
                  className={`text-xs px-3 py-1 rounded-md font-medium transition-colors ${
                    filterCat === c.key
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder={t.searchPlaceholder}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full text-xs pl-8 pr-3 py-1.5 border border-slate-300 rounded-md focus:ring-2 focus:ring-slate-900 outline-none"
              />
            </div>
          </div>

          {/* Table */}
          <div className="border border-slate-200 rounded-lg overflow-hidden bg-white shadow-xs">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-slate-100 text-slate-700 border-b border-slate-200 uppercase font-semibold text-[10.5px]">
                <tr>
                  <th className="py-2.5 px-3">#</th>
                  <th className="py-2.5 px-3">{t.staffFullName}</th>
                  <th className="py-2.5 px-3">{t.staffCategory}</th>
                  <th className="py-2.5 px-3">{t.staffFunctionTitle}</th>
                  <th className="py-2.5 px-3">{t.staffGradeShort}</th>
                  <th className="py-2.5 px-3 text-center">{t.staffTeamGroup}</th>
                  <th className="py-2.5 px-3 text-center">{t.applyCycleBtn}</th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredStaff.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-slate-500">
                      {t.emptySearchState}
                    </td>
                  </tr>
                ) : (
                  filteredStaff.map((staff, idx) => (
                    <tr key={staff.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-2 px-3 text-slate-400 font-mono text-[11px]">{idx + 1}</td>
                      <td className="py-2 px-3 font-semibold text-slate-900">
                        <input
                          type="text"
                          value={staff.fullName}
                          onChange={(e) => onUpdateStaffField(staff.id, 'fullName', e.target.value)}
                          className="w-full bg-transparent border-b border-transparent hover:border-slate-300 focus:border-slate-900 focus:bg-white px-1 py-0.5 outline-none rounded-xs font-semibold"
                        />
                      </td>
                      <td className="py-2 px-3">
                        <select
                          value={staff.category}
                          onChange={(e) =>
                            onUpdateStaffField(staff.id, 'category', e.target.value as StaffCategory)
                          }
                          className="text-xs bg-slate-50 border border-slate-200 rounded px-1.5 py-0.5"
                        >
                          <option value="medical">Médical</option>
                          <option value="paramedical_day">Paramédical Jour</option>
                          <option value="paramedical_guard">Paramédical Garde</option>
                          <option value="hygiene">Hygiène</option>
                        </select>
                      </td>
                      <td className="py-2 px-3">
                        <input
                          type="text"
                          value={staff.rolePortrait}
                          onChange={(e) => onUpdateStaffField(staff.id, 'rolePortrait', e.target.value)}
                          className="w-full bg-transparent border-b border-transparent hover:border-slate-300 focus:border-slate-900 focus:bg-white px-1 py-0.5 outline-none rounded-xs"
                        />
                      </td>
                      <td className="py-2 px-3">
                        <input
                          type="text"
                          value={staff.gradeLandscape}
                          onChange={(e) => onUpdateStaffField(staff.id, 'gradeLandscape', e.target.value)}
                          className="w-full bg-transparent border-b border-transparent hover:border-slate-300 focus:border-slate-900 focus:bg-white px-1 py-0.5 outline-none rounded-xs"
                        />
                      </td>
                      <td className="py-2 px-3 text-center">
                        {staff.category === 'paramedical_guard' ? (
                          <select
                            value={staff.teamGroup}
                            onChange={(e) => onUpdateStaffField(staff.id, 'teamGroup', e.target.value)}
                            className="text-xs font-bold bg-amber-50 border border-amber-300 rounded px-1.5 py-0.5"
                          >
                            <option value="A">A</option>
                            <option value="B">B</option>
                            <option value="C">C</option>
                            <option value="D">D</option>
                            <option value="E">E</option>
                          </select>
                        ) : (
                          <span className="text-slate-300">—</span>
                        )}
                      </td>
                      <td className="py-2 px-3 text-center">
                        {staff.category === 'paramedical_guard' ? (
                          <button
                            type="button"
                            onClick={() => onResetActivityCycle(staff.id, 'guard', staff.teamGroup || 'A')}
                            title={t.cycleGuard5Days}
                            className="inline-flex items-center gap-1 text-[11px] text-blue-700 hover:text-blue-900 bg-blue-50 hover:bg-blue-100 px-2 py-0.5 rounded transition-colors"
                          >
                            <RotateCcw className="w-3 h-3" />
                            <span>Cycle 5J</span>
                          </button>
                        ) : staff.category === 'hygiene' ? (
                          <button
                            type="button"
                            onClick={() => onResetActivityCycle(staff.id, 'hygiene')}
                            title={t.cycleHygiene12h}
                            className="inline-flex items-center gap-1 text-[11px] text-emerald-700 hover:text-emerald-900 bg-emerald-50 hover:bg-emerald-100 px-2 py-0.5 rounded transition-colors"
                          >
                            <RotateCcw className="w-3 h-3" />
                            <span>12h Alt</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onResetActivityCycle(staff.id, 'workday')}
                            title={t.cycleWorkdayNormal}
                            className="inline-flex items-center gap-1 text-[11px] text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-2 py-0.5 rounded transition-colors"
                          >
                            <RotateCcw className="w-3 h-3" />
                            <span>Normal</span>
                          </button>
                        )}
                      </td>
                      <td className="py-2 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => onDeleteStaff(staff.id)}
                          className="p-1 text-red-600 hover:bg-red-50 rounded transition-colors"
                          title={t.deleteRow}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-slate-200 bg-slate-50 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-semibold hover:bg-slate-800 transition-colors"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
};
