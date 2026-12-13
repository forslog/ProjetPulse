import React from 'react';
import { X, Settings2 } from 'lucide-react';
import { HospitalDocumentConfig } from '../db/objectboxEngine';
import { TranslationDictionary } from '../i18n/translations';

interface HeaderConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: HospitalDocumentConfig;
  t: TranslationDictionary;
  onUpdateConfig: (partial: Partial<HospitalDocumentConfig>) => void;
}

export const HeaderConfigModal: React.FC<HeaderConfigModalProps> = ({
  isOpen,
  onClose,
  config,
  t,
  onUpdateConfig,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs no-print">
      <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-3xl max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-900 text-white">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center">
              <Settings2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold">{t.headerConfigTitle}</h2>
              <p className="text-xs text-slate-300">
                Paramètres officiels des documents (Rhumatologie - E.H. Aïn El Türck)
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

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.republicLine}
              </label>
              <input
                type="text"
                value={config.republicHeader}
                onChange={(e) => onUpdateConfig({ republicHeader: e.target.value })}
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded focus:ring-2 focus:ring-slate-900 outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.ministryLine}
              </label>
              <input
                type="text"
                value={config.ministryHeader}
                onChange={(e) => onUpdateConfig({ ministryHeader: e.target.value })}
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded focus:ring-2 focus:ring-slate-900 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.hospitalLine}
              </label>
              <input
                type="text"
                value={config.hospitalHeader}
                onChange={(e) => onUpdateConfig({ hospitalHeader: e.target.value })}
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded focus:ring-2 focus:ring-slate-900 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.unitLine}
              </label>
              <input
                type="text"
                value={config.unitTitle}
                onChange={(e) => onUpdateConfig({ unitTitle: e.target.value })}
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded focus:ring-2 focus:ring-slate-900 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.cityDateLine} (Portrait)
              </label>
              <input
                type="text"
                value={config.cityDatePortrait}
                onChange={(e) => onUpdateConfig({ cityDatePortrait: e.target.value })}
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded focus:ring-2 focus:ring-slate-900 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.cityDateLine} (Paysage)
              </label>
              <input
                type="text"
                value={config.cityDateLandscape}
                onChange={(e) => onUpdateConfig({ cityDateLandscape: e.target.value })}
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded focus:ring-2 focus:ring-slate-900 outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.nbNoticeLine}
              </label>
              <input
                type="text"
                value={config.nbNotice}
                onChange={(e) => onUpdateConfig({ nbNotice: e.target.value })}
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded focus:ring-2 focus:ring-slate-900 outline-none"
              />
            </div>
          </div>

          <div className="border-t border-slate-200 pt-4 mt-4">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-3">
              Signatures Officielles (4 signataires)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
              {[0, 1, 2, 3].map((idx) => (
                <div key={idx}>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Signataire {idx + 1}
                  </label>
                  <input
                    type="text"
                    value={config.signaturesLandscape[idx]}
                    onChange={(e) => {
                      const next = [...config.signaturesLandscape] as [string, string, string, string];
                      next[idx] = e.target.value;
                      const nextPortrait = [...config.signaturesPortrait] as [string, string, string, string];
                      nextPortrait[idx] = e.target.value;
                      onUpdateConfig({ signaturesLandscape: next, signaturesPortrait: nextPortrait });
                    }}
                    className="w-full text-xs px-2.5 py-1.5 border border-slate-300 rounded focus:ring-2 focus:ring-slate-900 outline-none font-medium text-center"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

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
