import React, { useState } from 'react';
import { X, Copy, Check, Download, Code } from 'lucide-react';
import { TranslationDictionary } from '../i18n/translations';

interface FlutterExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  t: TranslationDictionary;
}

const DART_CODE = `// ==============================================================================
// Flutter + ObjectBox Production Architecture
// Service de Rhumatologie - E.H. d'Aïn El Türck - Dr. Medjber Tami
// Generated Model & Store for Schedules & 31-Day Activity Tables
// ==============================================================================

import 'package:objectbox/objectbox.dart';
import 'package:pdf/pdf.dart';
import 'package:pdf/widgets.dart' as pw;

/// Enum for Hospital Staff Category
enum StaffCategory {
  medical,
  paramedicalDay,
  paramedicalGuard,
  hygiene,
}

@Entity()
class StaffEntity {
  @Id()
  int id = 0;

  @Index()
  String fullName;

  @Index()
  String category; // 'medical', 'paramedical_day', 'paramedical_guard', 'hygiene'

  String rolePortrait; // Function in Portrait PDF (e.g. "Médecin Chef Rhumatologue")
  String gradeLandscape; // Grade in Landscape PDF (e.g. "Médecin Chef")
  String obsPortrait;
  String horaireBlock; // '08h-16h', '16h', '12h'

  @Index()
  String teamGroup; // '', 'A', 'B', 'C', 'D', 'E'

  @Index()
  int portraitOrder;

  @Index()
  int landscapeOrder;

  // Weekly schedule JSON string for Sunday to Thursday
  String weeklyScheduleJson;

  // 31-day activity schedule JSON map { "1": "N", "2": "RE", ... }
  String dailyActivityJson;

  StaffEntity({
    this.id = 0,
    required this.fullName,
    required this.category,
    required this.rolePortrait,
    required this.gradeLandscape,
    this.obsPortrait = '',
    this.horaireBlock = '08h-16h',
    this.teamGroup = '',
    this.portraitOrder = 0,
    this.landscapeOrder = 0,
    this.weeklyScheduleJson = '{}',
    this.dailyActivityJson = '{}',
  });
}

@Entity()
class HospitalDocumentConfigEntity {
  @Id()
  int id = 1;

  String republicHeader;
  String ministryHeader;
  String hospitalHeader;
  String unitTitle;

  String pdf1Page1Title;
  String pdf1Page1Subtitle;
  String pdf1Page1Obs;

  String cityDatePortrait;
  String cityDateLandscape;
  String nbNotice;

  String signaturesPortraitJson; // 4 signatures
  String signaturesLandscapeJson; // 4 signatures

  HospitalDocumentConfigEntity({
    this.id = 1,
    this.republicHeader = 'RÉPUBLIQUE ALGÉRIENNE DÉMOCRATIQUE ET POPULAIRE',
    this.ministryHeader = 'MINISTÈRE DE LA SANTÉ, DE LA POPULATION ET DE LA RÉFORME HOSPITALIÈRE',
    this.hospitalHeader = "Établissement Hospitalier d'Aïn El Türck - Dr. Medjber Tami",
    this.unitTitle = 'Unité : Service de Rhumatologie',
    this.pdf1Page1Title = "Planning des Médecins – Mois d'Octobre 2026",
    this.pdf1Page1Subtitle = 'DE 8H À 16H',
    this.pdf1Page1Obs = 'OBS : Journée de RCP tous les Mardis à 11 h',
    this.cityDatePortrait = 'fait à aïn el Türck le : 26/09/2026',
    this.cityDateLandscape = 'Fait à Aïn el Türck le : 26/09/2026',
    this.nbNotice = "N.B : Toutes modifications de programme ne doivent se faire qu'après accord de la direction",
    this.signaturesPortraitJson = '["Le Médecin chef","Le Surveillant Médical","DAPM","Le Directeur Général"]',
    this.signaturesLandscapeJson = '["Le Médecin Chef","Le Surveillant Médical","DAPM","Le Directeur Général"]',
  });
}

/// ObjectBox Repository with Reactive Queries and Pagination
class HospitalObjectBoxRepository {
  final Store store;
  late final Box<StaffEntity> staffBox;
  late final Box<HospitalDocumentConfigEntity> configBox;

  HospitalObjectBoxRepository(this.store) {
    staffBox = store.box<StaffEntity>();
    configBox = store.box<HospitalDocumentConfigEntity>();
  }

  /// Paginated query builder matching ObjectBox recommendations
  List<StaffEntity> getStaffByCategory(
    String category, {
    int offset = 0,
    int limit = 20,
  }) {
    final query = staffBox
        .query(StaffEntity_.category.equals(category))
        .order(StaffEntity_.landscapeOrder)
        .build();

    query
      ..offset = offset
      ..limit = limit;

    final results = query.find();
    query.close();
    return results;
  }

  /// 5-Day Guard cycle generator for Teams A to E
  void applyGuardCycle(int staffId, String team) {
    const cycle = ['Jour', 'Nuit', 'RE', 'RE', 'RE'];
    final offsetMap = {'A': 0, 'B': 3, 'C': 1, 'D': 4, 'E': 2};
    final startOffset = offsetMap[team] ?? 0;

    final staff = staffBox.get(staffId);
    if (staff == null) return;

    final Map<String, String> act = {};
    for (int d = 1; d <= 31; d++) {
      act[d.toString()] = cycle[(d - 1 + startOffset) % 5];
    }
    // PDF exact override for Bouaziz Nacer (Day 9 and 10 = RE)
    if (staff.fullName.contains('Bouaziz')) {
      act['9'] = 'RE';
      act['10'] = 'RE';
    }

    staff.dailyActivityJson = act.toString();
    staffBox.put(staff);
  }
}
`;

export const FlutterExportModal: React.FC<FlutterExportModalProps> = ({
  isOpen,
  onClose,
  t,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(DART_CODE);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const element = document.createElement('a');
    const file = new Blob([DART_CODE], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = 'hospital_objectbox_model.dart';
    document.body.appendChild(element);
    element.click();
    element.remove();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs no-print">
      <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-900 text-white">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center">
              <Code className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold">{t.flutterCodeTitle}</h2>
              <p className="text-xs text-slate-300">{t.flutterCodeDesc}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-slate-400">lib/models/hospital_objectbox_model.dart</span>
            <div className="flex items-center gap-2">
              <button
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold rounded transition-colors border border-slate-700"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? t.copiedBadge : t.copyCodeBtn}</span>
              </button>
              <button
                onClick={handleDownload}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{t.downloadDartFile}</span>
              </button>
            </div>
          </div>

          <pre className="text-xs font-mono text-slate-200 bg-black/60 p-4 rounded-lg overflow-x-auto leading-relaxed border border-slate-800">
            <code>{DART_CODE}</code>
          </pre>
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
