import React from 'react';
import { X, ShieldCheck, AlertTriangle } from 'lucide-react';
import { TranslationDictionary } from '../i18n/translations';

interface LegalPrivacyModalProps {
  isOpen: boolean;
  onClose: () => void;
  t: TranslationDictionary;
  onWipeData: () => void;
}

export const LegalPrivacyModal: React.FC<LegalPrivacyModalProps> = ({
  isOpen,
  onClose,
  t,
  onWipeData,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs no-print">
      <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-900 text-white">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold">{t.privacyPolicyTitle}</h2>
              <p className="text-xs text-slate-300">Confidentialité &amp; Sécurité des données hospitalières</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4 text-xs text-slate-700 leading-relaxed">
          <section className="space-y-1">
            <h3 className="font-bold text-slate-900 text-sm">1. Stockage Local &amp; Souveraineté des Données</h3>
            <p>
              Toutes les données du personnel, des plannings et des tableaux d'activité sont stockées localement dans
              le moteur ObjectBox (IndexedDB / LocalStorage de votre navigateur). Aucune donnée médicale ou nominative
              n'est envoyée vers un serveur tiers ou un service de télémétrie.
            </p>
          </section>

          <section className="space-y-1">
            <h3 className="font-bold text-slate-900 text-sm">2. Respect du Secret Médical &amp; Administratif</h3>
            <p>
              L'application a été conçue pour le Service de Rhumatologie de l'Établissement Hospitalier d'Aïn El Türck
              (Dr. Medjber Tami). Les fichiers d'exportation (JSON, PDF) sont générés localement côté client pour
              garantir une conformité totale avec les règles hospitalières de protection des données.
            </p>
          </section>

          <section className="space-y-2 border-t border-slate-200 pt-4">
            <div className="flex items-center gap-2 text-rose-700 font-bold text-sm">
              <AlertTriangle className="w-4 h-4" />
              <span>{t.deleteAccountTitle}</span>
            </div>
            <p>
              Vous pouvez à tout moment purger intégralement le cache et la base ObjectBox locale. Cette action est
              irréversible à moins que vous n'ayez préalablement sauvegardé un export JSON.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => {
                  if (window.confirm("Êtes-vous sûr de vouloir supprimer définitivement toutes les données locales ?")) {
                    onWipeData();
                  }
                }}
                className="px-3.5 py-2 bg-rose-600 hover:bg-rose-700 text-white font-semibold rounded-lg text-xs transition-colors"
              >
                {t.deleteLocalDataNow}
              </button>
            </div>
          </section>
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
