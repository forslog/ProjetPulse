import React, { useState, useEffect } from 'react';
import {
  Printer,
  RotateCcw,
  Users,
  Database,
  Code,
  ShieldCheck,
  Settings2,
  Paintbrush,
  ZoomIn,
  ZoomOut,
  Maximize2,
  FileText,
  Calendar,
  Languages,
} from 'lucide-react';
import {
  objectBoxStore,
  HospitalDocumentConfig,
  StaffEntity,
  DoctorWeeklySchedule,
  buildStandard08h16hActivity,
  buildGuard16hActivity,
  buildHygiene12hActivity,
} from './db/objectboxEngine';
import { translations, SupportedLocale } from './i18n/translations';
import { PortraitPdfSheets } from './components/PortraitPdfSheets';
import { LandscapePdfSheets } from './components/LandscapePdfSheets';
import { StaffManagerModal } from './components/StaffManagerModal';
import { ObjectBoxStudioModal } from './components/ObjectBoxStudioModal';
import { FlutterExportModal } from './components/FlutterExportModal';
import { HeaderConfigModal } from './components/HeaderConfigModal';
import { LegalPrivacyModal } from './components/LegalPrivacyModal';

export default function App() {
  const [snapshot, setSnapshot] = useState(objectBoxStore.getSnapshot());
  const [locale, setLocale] = useState<SupportedLocale>('fr');

  // Navigation State
  const [pdfGroup, setPdfGroup] = useState<'portrait' | 'landscape'>('portrait');
  const [activePortraitPage, setActivePortraitPage] = useState<'all' | 'p1' | 'p2' | 'p3'>('all');
  const [activeLandscapePage, setActiveLandscapePage] = useState<'all' | 'p1' | 'p2' | 'p3' | 'p4' | 'p5'>('all');

  // Paint Brush for Fast 31-Day Coding
  const [paintBrush, setPaintBrush] = useState<string | null>(null);

  // Zoom scale for comfortable viewing on any screen
  const [zoomScale, setZoomScale] = useState<number>(0.95);

  // Modals
  const [isStaffModalOpen, setIsStaffModalOpen] = useState(false);
  const [isObjectBoxModalOpen, setIsObjectBoxModalOpen] = useState(false);
  const [isFlutterModalOpen, setIsFlutterModalOpen] = useState(false);
  const [isHeaderModalOpen, setIsHeaderModalOpen] = useState(false);
  const [isLegalModalOpen, setIsLegalModalOpen] = useState(false);

  // Subscribe to ObjectBox Reactive Store
  useEffect(() => {
    const unsubscribe = objectBoxStore.subscribe(() => {
      setSnapshot({ ...objectBoxStore.getSnapshot() });
    });
    return unsubscribe;
  }, []);

  // Update HTML Dir for Arabic Support
  useEffect(() => {
    document.documentElement.setAttribute('dir', locale === 'ar' ? 'rtl' : 'ltr');
    document.documentElement.setAttribute('lang', locale);
  }, [locale]);

  const t = translations[locale];
  const config = snapshot.config;
  const staffList = snapshot.staffBox;

  // Handlers for store updates
  const handleUpdateConfig = (partial: Partial<HospitalDocumentConfig>) => {
    objectBoxStore.updateConfig(partial);
  };

  const handleUpdateStaffField = <K extends keyof StaffEntity>(
    id: number,
    field: K,
    value: StaffEntity[K]
  ) => {
    objectBoxStore.updateStaffField(id, field, value);
  };

  const handleUpdateStaffDayCell = (id: number, day: number, code: string) => {
    objectBoxStore.updateStaffDayCell(id, day, code);
  };

  const handleUpdateDoctorWeekly = (
    id: number,
    dayKey: keyof DoctorWeeklySchedule,
    value: string
  ) => {
    objectBoxStore.updateDoctorWeeklyCell(id, dayKey, value);
  };

  const handleAddStaff = (entity: Omit<StaffEntity, 'id'>) => {
    objectBoxStore.putStaff(entity);
  };

  const handleDeleteStaff = (id: number) => {
    objectBoxStore.removeStaff(id);
  };

  const handleResetActivityCycle = (
    id: number,
    cycleType: 'workday' | 'guard' | 'hygiene',
    team?: string
  ) => {
    let act: Record<number, string> = {};
    if (cycleType === 'workday') {
      act = buildStandard08h16hActivity();
    } else if (cycleType === 'guard') {
      act = buildGuard16hActivity(team || 'A');
    } else if (cycleType === 'hygiene') {
      act = buildHygiene12hActivity(false);
    }
    const staff = staffList.find((s) => s.id === id);
    if (staff) {
      objectBoxStore.putStaff({
        ...staff,
        dailyActivity: act,
      });
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleResetToSeed = () => {
    objectBoxStore.resetToOriginalPdfs();
  };

  const paintBrushes = [
    { label: 'Off', val: null, bg: 'bg-slate-200 text-slate-800' },
    { label: 'N', val: 'N', bg: 'bg-emerald-100 text-emerald-900 border-emerald-300' },
    { label: 'RE', val: 'RE', bg: 'bg-amber-100 text-amber-900 border-amber-300' },
    { label: 'Jour', val: 'Jour', bg: 'bg-blue-100 text-blue-900 border-blue-300' },
    { label: 'Nuit', val: 'Nuit', bg: 'bg-purple-100 text-purple-900 border-purple-300' },
    { label: 'C', val: 'C', bg: 'bg-indigo-100 text-indigo-900 border-indigo-300' },
    { label: 'CM', val: 'CM', bg: 'bg-rose-100 text-rose-900 border-rose-300' },
    { label: 'M', val: 'M', bg: 'bg-pink-100 text-pink-900 border-pink-300' },
    { label: 'F', val: 'F', bg: 'bg-red-100 text-red-900 border-red-300' },
  ];

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col font-sans">
      {/* =====================================================================
          TOP NAVIGATION BAR (no-print)
          ===================================================================== */}
      <header className="no-print sticky top-0 z-40 bg-slate-900 text-white border-b border-slate-800 shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
          {/* Brand & Hospital Subtitle */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-white shadow-sm">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-sm tracking-tight text-white flex items-center gap-2">
                <span>{t.appTitle}</span>
                <span className="text-[10px] bg-blue-500/30 text-blue-300 border border-blue-400/40 px-1.5 py-0.2 rounded font-mono">
                  Octobre 2026
                </span>
              </div>
              <div className="text-[11px] text-slate-400 leading-none">
                {t.appSubtitle} (Dr. Medjber Tami)
              </div>
            </div>
          </div>

          {/* Center Navigation Actions */}
          <div className="flex items-center gap-1.5 overflow-x-auto">
            <button
              onClick={() => setIsStaffModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
            >
              <Users className="w-3.5 h-3.5 text-blue-400" />
              <span>{t.navStaffManager}</span>
              <span className="text-[10px] bg-slate-700 px-1.5 py-0.2 rounded font-mono">
                {staffList.length}
              </span>
            </button>

            <button
              onClick={() => setIsObjectBoxModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
            >
              <Database className="w-3.5 h-3.5 text-emerald-400" />
              <span>{t.navObjectBoxStudio}</span>
            </button>

            <button
              onClick={() => setIsFlutterModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
            >
              <Code className="w-3.5 h-3.5 text-indigo-400" />
              <span>{t.navFlutterExport}</span>
            </button>

            <button
              onClick={() => setIsHeaderModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
            >
              <Settings2 className="w-3.5 h-3.5 text-amber-400" />
              <span>En-têtes</span>
            </button>
          </div>

          {/* Right Utilities (Language, Privacy, Print) */}
          <div className="flex items-center gap-2">
            {/* Language Switcher */}
            <div className="flex items-center bg-slate-800 border border-slate-700 rounded-md p-0.5 text-xs">
              <Languages className="w-3 h-3 text-slate-400 ml-1.5 mr-1" />
              <button
                onClick={() => setLocale('fr')}
                className={`px-1.5 py-0.5 rounded text-[11px] font-bold ${
                  locale === 'fr' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                FR
              </button>
              <button
                onClick={() => setLocale('ar')}
                className={`px-1.5 py-0.5 rounded text-[11px] font-bold ${
                  locale === 'ar' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                عربي
              </button>
              <button
                onClick={() => setLocale('en')}
                className={`px-1.5 py-0.5 rounded text-[11px] font-bold ${
                  locale === 'en' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                EN
              </button>
            </div>

            <button
              onClick={() => setIsLegalModalOpen(true)}
              title={t.navLegalPrivacy}
              className="p-1.5 text-slate-400 hover:text-slate-200 rounded-md hover:bg-slate-800 transition-colors"
            >
              <ShieldCheck className="w-4 h-4" />
            </button>

            {/* Print Button */}
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-md shadow-sm transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{t.printCurrentView}</span>
            </button>
          </div>
        </div>

        {/* Secondary Bar: Document format switcher & page filters */}
        <div className="bg-slate-950/80 px-4 py-2 border-t border-slate-800/80 text-xs">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
            {/* Format Switcher */}
            <div className="flex items-center gap-2">
              <div className="inline-flex rounded-lg bg-slate-900 p-0.5 border border-slate-800">
                <button
                  onClick={() => setPdfGroup('portrait')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
                    pdfGroup === 'portrait'
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>{t.pdf1GroupTitle}</span>
                </button>
                <button
                  onClick={() => setPdfGroup('landscape')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
                    pdfGroup === 'landscape'
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{t.pdf2GroupTitle}</span>
                </button>
              </div>

              {/* Sub-page selector */}
              {pdfGroup === 'portrait' ? (
                <div className="flex items-center gap-1 ml-2">
                  {[
                    { id: 'all', label: t.viewAllInGroup },
                    { id: 'p1', label: t.page1DoctorsPlanning },
                    { id: 'p2', label: t.page2DoctorsList },
                    { id: 'p3', label: t.page3ParamedicalPlanning },
                  ].map((p) => (
                    <button
                      key={p.id}
                      onClick={() => setActivePortraitPage(p.id as any)}
                      className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
                        activePortraitPage === p.id
                          ? 'bg-slate-700 text-amber-300 font-semibold'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="flex items-center gap-1 ml-2">
                  {[
                    { id: 'all', label: t.viewAllInGroup },
                    { id: 'p1', label: t.actPage1Medical },
                    { id: 'p2', label: t.actPage2ParamedicalDay },
                    { id: 'p3', label: t.actPage3ParamedicalGuard },
                    { id: 'p4', label: t.actPage4GuardSignatures },
                    { id: 'p5', label: t.actPage5Hygiene },
                  ].map((p) => (
                    <button
                      key={p.id}
                      onClick={() => setActiveLandscapePage(p.id as any)}
                      className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
                        activeLandscapePage === p.id
                          ? 'bg-slate-700 text-amber-300 font-semibold'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Quick Paint Tools (for 31-day activity) & Zoom */}
            <div className="flex items-center gap-4">
              {pdfGroup === 'landscape' && (
                <div className="flex items-center gap-1 bg-slate-900 border border-slate-800 rounded-md px-2 py-0.5">
                  <div className="flex items-center gap-1 text-[11px] text-slate-400 font-medium mr-1">
                    <Paintbrush className="w-3 h-3 text-amber-400" />
                    <span>{t.paintModeLabel}</span>
                  </div>
                  {paintBrushes.map((brush) => (
                    <button
                      key={brush.label}
                      onClick={() => setPaintBrush(brush.val)}
                      className={`px-1.5 py-0.5 rounded text-[10px] font-bold border transition-all ${
                        paintBrush === brush.val
                          ? 'ring-2 ring-amber-400 scale-105'
                          : 'opacity-70 hover:opacity-100'
                      } ${brush.bg}`}
                    >
                      {brush.label}
                    </button>
                  ))}
                </div>
              )}

              {/* Zoom Controls */}
              <div className="flex items-center gap-1.5 text-slate-400">
                <button
                  onClick={() => setZoomScale((z) => Math.max(0.5, z - 0.1))}
                  className="p-1 hover:text-white rounded"
                  title="Zoom Out"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <span className="text-[11px] font-mono w-9 text-center text-slate-300">
                  {Math.round(zoomScale * 100)}%
                </span>
                <button
                  onClick={() => setZoomScale((z) => Math.min(1.5, z + 0.1))}
                  className="p-1 hover:text-white rounded"
                  title="Zoom In"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setZoomScale(pdfGroup === 'portrait' ? 0.95 : 0.85)}
                  className="p-1 hover:text-white rounded"
                  title="Ajuster l'affichage"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Restore Seed Data */}
              <button
                onClick={() => {
                  if (window.confirm(t.resetConfirmTitle)) {
                    handleResetToSeed();
                  }
                }}
                title={t.resetDefaultData}
                className="inline-flex items-center gap-1 text-slate-400 hover:text-rose-400 transition-colors text-[11px]"
              >
                <RotateCcw className="w-3 h-3" />
                <span className="hidden sm:inline">{t.resetDefaultData}</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* =====================================================================
          MAIN DOCUMENT WORKSPACE (Interactive Sheet Render)
          ===================================================================== */}
      <main className="flex-1 overflow-x-auto py-8 px-4 flex flex-col items-center">
        {/* Banner with instructions (no-print) */}
        <div className="no-print max-w-4xl w-full mb-4 bg-amber-50 border border-amber-200 text-amber-900 rounded-lg px-4 py-2 text-xs flex items-center justify-between shadow-xs">
          <span>{t.editModeHint}</span>
          <span className="font-semibold text-amber-800">
            {pdfGroup === 'portrait' ? t.orientationPortrait : t.orientationLandscape}
          </span>
        </div>

        {/* Scaled Sheet Container */}
        <div
          className="transition-transform duration-150 origin-top flex flex-col items-center"
          style={{ transform: `scale(${zoomScale})` }}
        >
          {pdfGroup === 'portrait' ? (
            <PortraitPdfSheets
              activeSubPage={activePortraitPage}
              config={config}
              staffList={staffList}
              onUpdateConfig={handleUpdateConfig}
              onUpdateStaffField={handleUpdateStaffField}
              onUpdateDoctorWeekly={handleUpdateDoctorWeekly}
              onAddStaff={handleAddStaff}
              onDeleteStaff={handleDeleteStaff}
            />
          ) : (
            <LandscapePdfSheets
              activeSubPage={activeLandscapePage}
              config={config}
              staffList={staffList}
              paintBrush={paintBrush}
              onUpdateConfig={handleUpdateConfig}
              onUpdateStaffField={handleUpdateStaffField}
              onUpdateStaffDayCell={handleUpdateStaffDayCell}
              onAddStaff={handleAddStaff}
              onDeleteStaff={handleDeleteStaff}
            />
          )}
        </div>
      </main>

      {/* =====================================================================
          MODAL DIALOGS
          ===================================================================== */}
      <StaffManagerModal
        isOpen={isStaffModalOpen}
        onClose={() => setIsStaffModalOpen(false)}
        staffList={staffList}
        t={t}
        onAddStaff={handleAddStaff}
        onUpdateStaffField={handleUpdateStaffField}
        onDeleteStaff={handleDeleteStaff}
        onResetActivityCycle={handleResetActivityCycle}
      />

      <ObjectBoxStudioModal
        isOpen={isObjectBoxModalOpen}
        onClose={() => setIsObjectBoxModalOpen(false)}
        snapshot={snapshot}
        t={t}
        onResetToSeed={handleResetToSeed}
        onImportJson={(json) => objectBoxStore.importJsonSnapshot(json)}
      />

      <FlutterExportModal
        isOpen={isFlutterModalOpen}
        onClose={() => setIsFlutterModalOpen(false)}
        t={t}
      />

      <HeaderConfigModal
        isOpen={isHeaderModalOpen}
        onClose={() => setIsHeaderModalOpen(false)}
        config={config}
        t={t}
        onUpdateConfig={handleUpdateConfig}
      />

      <LegalPrivacyModal
        isOpen={isLegalModalOpen}
        onClose={() => setIsLegalModalOpen(false)}
        t={t}
        onWipeData={() => {
          localStorage.clear();
          handleResetToSeed();
          setIsLegalModalOpen(false);
        }}
      />
    </div>
  );
}
