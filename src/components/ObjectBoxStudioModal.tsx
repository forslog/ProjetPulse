import React, { useState } from 'react';
import { X, Database, Download, Upload, RotateCcw, Search, Terminal } from 'lucide-react';
import { ObjectBoxDatabaseSnapshot, StaffEntity } from '../db/objectboxEngine';
import { TranslationDictionary } from '../i18n/translations';

interface ObjectBoxStudioModalProps {
  isOpen: boolean;
  onClose: () => void;
  snapshot: ObjectBoxDatabaseSnapshot;
  t: TranslationDictionary;
  onResetToSeed: () => void;
  onImportJson: (json: string) => boolean;
}

export const ObjectBoxStudioModal: React.FC<ObjectBoxStudioModalProps> = ({
  isOpen,
  onClose,
  snapshot,
  t,
  onResetToSeed,
  onImportJson,
}) => {
  const [offset, setOffset] = useState(0);
  const [limit, setLimit] = useState(10);
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [queryTerm, setQueryTerm] = useState('');
  const [importText, setImportText] = useState('');
  const [importStatus, setImportStatus] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleExportJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(snapshot, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `objectbox_store_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleImportSubmit = () => {
    if (!importText.trim()) return;
    const ok = onImportJson(importText.trim());
    if (ok) {
      setImportStatus('Importation réussie avec succès !');
      setImportText('');
    } else {
      setImportStatus("Erreur : format JSON ObjectBox invalide.");
    }
  };

  // ObjectBox Paginated Query Simulation
  const allStaff = snapshot.staffBox;
  const filtered = allStaff.filter((s) => {
    if (categoryFilter !== 'all' && s.category !== categoryFilter) return false;
    if (queryTerm.trim()) {
      const q = queryTerm.toLowerCase();
      return (
        s.fullName.toLowerCase().includes(q) ||
        s.rolePortrait.toLowerCase().includes(q) ||
        s.gradeLandscape.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const totalCount = filtered.length;
  const pageItems = filtered.slice(offset, offset + limit);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs no-print">
      <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-900 text-white">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold flex items-center gap-2">
                <span>ObjectBox Local Reactive Engine</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  ONLINE
                </span>
              </h2>
              <p className="text-xs text-slate-300">
                Store ID: <code className="font-mono text-amber-300">eh_ain_el_turck_store</code> | Version:{' '}
                {snapshot.version} | Dernier commit : {new Date(snapshot.updatedAt).toLocaleTimeString()}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Studio Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Top Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
              <div className="text-xs font-semibold text-slate-500 uppercase">Staff Box (Entités)</div>
              <div className="text-2xl font-bold font-mono text-slate-900 mt-1">{allStaff.length}</div>
              <div className="text-[11px] text-slate-500 mt-0.5">@Entity(StaffEntity)</div>
            </div>

            <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
              <div className="text-xs font-semibold text-slate-500 uppercase">Config Box</div>
              <div className="text-2xl font-bold font-mono text-slate-900 mt-1">1</div>
              <div className="text-[11px] text-slate-500 mt-0.5">@Entity(Singleton)</div>
            </div>

            <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
              <div className="text-xs font-semibold text-slate-500 uppercase">Index Secondaires</div>
              <div className="text-2xl font-bold font-mono text-slate-900 mt-1">4</div>
              <div className="text-[11px] text-slate-500 mt-0.5">category, order, name, id</div>
            </div>

            <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
              <div className="text-xs font-semibold text-slate-500 uppercase">Temps de Réponse</div>
              <div className="text-2xl font-bold font-mono text-emerald-600 mt-1">&lt; 1 ms</div>
              <div className="text-[11px] text-slate-500 mt-0.5">In-Memory + Async Local</div>
            </div>
          </div>

          {/* Query Inspector */}
          <div className="border border-slate-200 rounded-lg p-4 bg-white space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-800 uppercase tracking-wider">
                <Terminal className="w-4 h-4 text-slate-600" />
                <span>ObjectBox Query Inspector (.where / .offset / .limit)</span>
              </div>
              <div className="text-xs font-mono text-slate-500">
                Total trouvé: <span className="font-bold text-slate-800">{totalCount}</span>
              </div>
            </div>

            {/* Query Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="QueryBuilder filter..."
                  value={queryTerm}
                  onChange={(e) => {
                    setQueryTerm(e.target.value);
                    setOffset(0);
                  }}
                  className="w-full text-xs pl-8 pr-2.5 py-1.5 border border-slate-300 rounded focus:ring-2 focus:ring-slate-900 outline-none"
                />
              </div>

              <div>
                <select
                  value={categoryFilter}
                  onChange={(e) => {
                    setCategoryFilter(e.target.value);
                    setOffset(0);
                  }}
                  className="w-full text-xs px-2 py-1.5 border border-slate-300 rounded focus:ring-2 focus:ring-slate-900 outline-none"
                >
                  <option value="all">Toutes catégories</option>
                  <option value="medical">medical (Médecins)</option>
                  <option value="paramedical_day">paramedical_day (Jour)</option>
                  <option value="paramedical_guard">paramedical_guard (16h)</option>
                  <option value="hygiene">hygiene (12h)</option>
                </select>
              </div>

              <div className="flex items-center gap-2 text-xs">
                <span className="text-slate-500 font-mono">Offset:</span>
                <input
                  type="number"
                  min={0}
                  value={offset}
                  onChange={(e) => setOffset(Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-20 text-xs px-2 py-1 border border-slate-300 rounded font-mono"
                />
              </div>

              <div className="flex items-center gap-2 text-xs">
                <span className="text-slate-500 font-mono">Limit:</span>
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={limit}
                  onChange={(e) => setLimit(Math.max(1, parseInt(e.target.value) || 10))}
                  className="w-20 text-xs px-2 py-1 border border-slate-300 rounded font-mono"
                />
              </div>
            </div>

            {/* Results Table */}
            <div className="border border-slate-200 rounded overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-700 font-semibold uppercase text-[10px]">
                  <tr>
                    <th className="py-2 px-3">@Id</th>
                    <th className="py-2 px-3">fullName</th>
                    <th className="py-2 px-3">category</th>
                    <th className="py-2 px-3">rolePortrait</th>
                    <th className="py-2 px-3">horaire</th>
                    <th className="py-2 px-3">team</th>
                    <th className="py-2 px-3 text-right">31-day activity entries</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
                  {pageItems.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-6 text-center text-slate-400">
                        Aucun résultat avec ces critères.
                      </td>
                    </tr>
                  ) : (
                    pageItems.map((s) => (
                      <tr key={s.id} className="hover:bg-slate-50">
                        <td className="py-1.5 px-3 text-slate-500 font-bold">{s.id}</td>
                        <td className="py-1.5 px-3 font-sans font-semibold text-slate-900">{s.fullName}</td>
                        <td className="py-1.5 px-3 text-blue-600">{s.category}</td>
                        <td className="py-1.5 px-3 font-sans text-slate-700">{s.rolePortrait}</td>
                        <td className="py-1.5 px-3">{s.horaireBlock}</td>
                        <td className="py-1.5 px-3 font-bold text-amber-700">{s.teamGroup || '-'}</td>
                        <td className="py-1.5 px-3 text-right text-emerald-600">
                          {Object.keys(s.dailyActivity).length} jours indexés
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination footer */}
            <div className="flex items-center justify-between text-xs text-slate-500 pt-2">
              <div>
                Affichage {totalCount > 0 ? offset + 1 : 0} à {Math.min(offset + limit, totalCount)} sur {totalCount}
              </div>
              <div className="flex gap-2">
                <button
                  disabled={offset <= 0}
                  onClick={() => setOffset(Math.max(0, offset - limit))}
                  className="px-2.5 py-1 border border-slate-300 rounded hover:bg-slate-100 disabled:opacity-40"
                >
                  Précédent
                </button>
                <button
                  disabled={offset + limit >= totalCount}
                  onClick={() => setOffset(offset + limit)}
                  className="px-2.5 py-1 border border-slate-300 rounded hover:bg-slate-100 disabled:opacity-40"
                >
                  Suivant
                </button>
              </div>
            </div>
          </div>

          {/* Backup / Export / Import / Restore Controls */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="border border-slate-200 rounded-lg p-4 bg-slate-50 space-y-3">
              <div className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Sauvegarde &amp; Restauration
              </div>
              <p className="text-xs text-slate-600">
                Exportez toutes vos données modifiées sous forme d'instantané JSON ou restaurez le modèle d'origine d'Octobre 2026.
              </p>
              <div className="flex flex-wrap gap-2 pt-2">
                <button
                  onClick={handleExportJson}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Exporter JSON</span>
                </button>
                <button
                  onClick={() => {
                    if (window.confirm("Êtes-vous sûr de vouloir réinitialiser toutes les données d'Octobre 2026 ?")) {
                      onResetToSeed();
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-300 text-xs font-semibold rounded transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Restaurer données d'origine</span>
                </button>
              </div>
            </div>

            <div className="border border-slate-200 rounded-lg p-4 bg-slate-50 space-y-3">
              <div className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Importer Instantané JSON
              </div>
              <textarea
                placeholder="Collez ici le JSON complet d'un snapshot ObjectBox..."
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
                rows={3}
                className="w-full text-xs font-mono p-2 border border-slate-300 rounded bg-white outline-none focus:ring-2 focus:ring-slate-900"
              />
              {importStatus && (
                <div className="text-xs font-medium text-emerald-700">{importStatus}</div>
              )}
              <div className="flex justify-end">
                <button
                  onClick={handleImportSubmit}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded transition-colors"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Importer JSON</span>
                </button>
              </div>
            </div>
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
