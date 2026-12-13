import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import {
  HospitalDocumentConfig,
  StaffEntity,
  buildStandard08h16hActivity,
  buildGuard16hActivity,
  buildHygiene12hActivity,
} from '../db/objectboxEngine';
import { EditableText } from './EditableText';

interface LandscapePdfSheetsProps {
  activeSubPage: 'all' | 'p1' | 'p2' | 'p3' | 'p4' | 'p5';
  config: HospitalDocumentConfig;
  staffList: StaffEntity[];
  paintBrush: string | null;
  onUpdateConfig: (partial: Partial<HospitalDocumentConfig>) => void;
  onUpdateStaffField: <K extends keyof StaffEntity>(id: number, field: K, value: StaffEntity[K]) => void;
  onUpdateStaffDayCell: (id: number, day: number, code: string) => void;
  onAddStaff: (entity: Omit<StaffEntity, 'id'>) => void;
  onDeleteStaff: (id: number) => void;
}

const OfficialLandscapeHeader: React.FC<{
  config: HospitalDocumentConfig;
  onUpdateConfig: (partial: Partial<HospitalDocumentConfig>) => void;
}> = ({ config, onUpdateConfig }) => (
  <div className="font-pdf text-black mb-1">
    <div className="text-center leading-[1.15]">
      <div className="text-[13px] font-semibold tracking-tight">
        <EditableText
          value={config.republicHeader}
          onChange={(v) => onUpdateConfig({ republicHeader: v })}
        />
      </div>
      <div className="text-[11.5px] font-medium tracking-tight">
        <EditableText
          value={config.ministryHeader}
          onChange={(v) => onUpdateConfig({ ministryHeader: v })}
        />
      </div>
      <div className="text-[11.5px] font-medium">
        <EditableText
          value={config.hospitalHeader}
          onChange={(v) => onUpdateConfig({ hospitalHeader: v })}
        />
      </div>
    </div>
    <div className="mt-1 text-[12px] font-medium">
      <EditableText
        value={config.unitTitle}
        onChange={(v) => onUpdateConfig({ unitTitle: v })}
      />
    </div>
  </div>
);

const OfficialLandscapeFooter: React.FC<{
  config: HospitalDocumentConfig;
  onUpdateConfig: (partial: Partial<HospitalDocumentConfig>) => void;
}> = ({ config, onUpdateConfig }) => {
  const sigs = config.signaturesLandscape;
  const updateSig = (idx: 0 | 1 | 2 | 3, val: string) => {
    const next: [string, string, string, string] = [...sigs] as [string, string, string, string];
    next[idx] = val;
    onUpdateConfig({ signaturesLandscape: next });
  };

  return (
    <div className="font-pdf text-black mt-auto pt-2">
      <div className="text-right text-[11.5px] font-medium pr-1 mb-1">
        <EditableText
          value={config.cityDateLandscape}
          onChange={(v) => onUpdateConfig({ cityDateLandscape: v })}
        />
      </div>

      {/* Legend Block */}
      <div className="border border-black px-2 py-1 text-[11px] leading-snug flex flex-wrap items-center justify-between gap-1 mb-1 bg-white">
        {config.legendItems.map((item, idx) => (
          <span key={idx} className="font-medium whitespace-nowrap">
            <EditableText
              value={item}
              onChange={(newVal) => {
                const next = [...config.legendItems];
                next[idx] = newVal;
                onUpdateConfig({ legendItems: next });
              }}
            />
            {idx < config.legendItems.length - 1 && <span className="mx-1 text-slate-400">|</span>}
          </span>
        ))}
      </div>

      {/* NB Notice */}
      <div className="text-[11px] font-semibold text-center mb-4">
        <EditableText
          value={config.nbNotice}
          onChange={(v) => onUpdateConfig({ nbNotice: v })}
        />
      </div>

      {/* 4 Signatures Grid */}
      <div className="grid grid-cols-4 text-center text-[12px] font-semibold pb-1">
        <div>
          <EditableText value={sigs[0]} onChange={(v) => updateSig(0, v)} />
        </div>
        <div>
          <EditableText value={sigs[1]} onChange={(v) => updateSig(1, v)} />
        </div>
        <div>
          <EditableText value={sigs[2]} onChange={(v) => updateSig(2, v)} />
        </div>
        <div>
          <EditableText value={sigs[3]} onChange={(v) => updateSig(3, v)} />
        </div>
      </div>
    </div>
  );
};

export const LandscapePdfSheets: React.FC<LandscapePdfSheetsProps> = ({
  activeSubPage,
  config,
  staffList,
  paintBrush,
  onUpdateConfig,
  onUpdateStaffField,
  onUpdateStaffDayCell,
  onAddStaff,
  onDeleteStaff,
}) => {
  const doctors = staffList
    .filter((s) => s.category === 'medical')
    .sort((a, b) => a.landscapeOrder - b.landscapeOrder || a.id - b.id);

  const paramedicalDay = staffList
    .filter((s) => s.category === 'paramedical_day')
    .sort((a, b) => a.landscapeOrder - b.landscapeOrder || a.id - b.id);

  const paramedicalGuard = staffList
    .filter((s) => s.category === 'paramedical_guard')
    .sort((a, b) => a.landscapeOrder - b.landscapeOrder || a.id - b.id);

  const hygieneStaff = staffList
    .filter((s) => s.category === 'hygiene')
    .sort((a, b) => a.landscapeOrder - b.landscapeOrder || a.id - b.id);

  const days = config.daysColumns;

  const handleCellClick = (staffId: number, day: number, currentVal: string) => {
    if (paintBrush) {
      onUpdateStaffDayCell(staffId, day, paintBrush);
    }
  };

  const renderDaysHeader = () => (
    <>
      <tr className="bg-black text-white text-[9.5px] font-semibold leading-none h-[18px]">
        {days.map((d) => (
          <th
            key={`dow-${d.day}`}
            className={`border border-black px-0.5 py-0.5 text-center min-w-[21px] max-w-[21px] ${
              d.isBlackColumn ? 'bg-neutral-900 text-amber-300 font-bold' : 'bg-black text-white'
            }`}
          >
            {d.dow}
          </th>
        ))}
      </tr>
      <tr className="bg-[#EDEDED] text-black text-[10px] font-bold leading-none h-[18px]">
        {days.map((d) => (
          <th
            key={`num-${d.day}`}
            className={`border border-black px-0.5 py-0.5 text-center min-w-[21px] max-w-[21px] ${
              d.isBlackColumn ? 'bg-neutral-800 text-white' : 'bg-[#EDEDED] text-black'
            }`}
          >
            {d.day}
          </th>
        ))}
      </tr>
    </>
  );

  const renderStaffDaysCells = (staff: StaffEntity) => {
    return days.map((d) => {
      const val = staff.dailyActivity[d.day] || '';
      return (
        <td
          key={`cell-${staff.id}-${d.day}`}
          onClick={() => handleCellClick(staff.id, d.day, val)}
          className={`border border-black text-center text-[10.5px] font-semibold p-0 cursor-pointer select-none transition-colors ${
            d.isBlackColumn ? 'bg-slate-100/70' : 'bg-white'
          } ${
            paintBrush ? 'hover:bg-amber-200' : 'hover:bg-blue-50'
          }`}
        >
          {paintBrush ? (
            <span className="block w-full h-full py-0.5 font-pdf">{val}</span>
          ) : (
            <EditableText
              value={val}
              onChange={(next) => onUpdateStaffDayCell(staff.id, d.day, next)}
              className="w-full text-center py-0.5 font-pdf"
            />
          )}
        </td>
      );
    });
  };

  return (
    <div className="flex flex-col items-center gap-8 print-only-container">
      {/* =====================================================================
          PDF 2 – PAGE 1: Personnel Médical (08h-16h)
          ===================================================================== */}
      {(activeSubPage === 'all' || activeSubPage === 'p1') && (
        <section
          aria-label="PDF 2 Page 1 - Tableau Activité Personnel Médical"
          className="a4-landscape-sheet shadow-xl border border-slate-300 px-[12mm] py-[10mm] flex flex-col justify-between font-pdf"
        >
          <div>
            <OfficialLandscapeHeader config={config} onUpdateConfig={onUpdateConfig} />

            {/* Document Title */}
            <div className="my-2 text-center">
              <h2 className="text-[14.5px] font-bold tracking-tight text-black uppercase">
                <EditableText
                  value={config.pdf2Page1Title}
                  onChange={(v) => onUpdateConfig({ pdf2Page1Title: v })}
                />
              </h2>
            </div>

            {/* 31-Day Grid Table */}
            <table className="w-full border-collapse border-[1.5px] border-black text-black">
              <thead>
                <tr>
                  <th
                    rowSpan={2}
                    className="border border-black bg-black text-white text-[11px] font-semibold w-[150px] px-1 text-center"
                  >
                    <EditableText
                      value={config.pdf2NameColHeader}
                      darkSurface
                      onChange={(v) => onUpdateConfig({ pdf2NameColHeader: v })}
                    />
                  </th>
                  <th
                    rowSpan={2}
                    className="border border-black bg-black text-white text-[11px] font-semibold w-[90px] px-1 text-center"
                  >
                    <EditableText
                      value={config.pdf2GradeColHeader}
                      darkSurface
                      onChange={(v) => onUpdateConfig({ pdf2GradeColHeader: v })}
                    />
                  </th>
                  {/* DOW and Num rows rendered below */}
                  {days.map((d) => (
                    <th
                      key={`dow-p1-${d.day}`}
                      className={`border border-black px-0.5 py-0.5 text-center text-[9px] font-bold min-w-[20px] max-w-[20px] ${
                        d.isBlackColumn ? 'bg-neutral-900 text-amber-300' : 'bg-black text-white'
                      }`}
                    >
                      {d.dow}
                    </th>
                  ))}
                </tr>
                <tr className="bg-[#EAEAEA] text-black text-[9.5px] font-bold leading-none h-[16px]">
                  {days.map((d) => (
                    <th
                      key={`num-p1-${d.day}`}
                      className={`border border-black px-0.5 py-0.5 text-center ${
                        d.isBlackColumn ? 'bg-neutral-800 text-white' : 'bg-[#EAEAEA] text-black'
                      }`}
                    >
                      {d.day}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {doctors.map((doc) => (
                  <tr key={doc.id} className="group h-[24px] hover:bg-amber-50/50">
                    <td className="border border-black px-1.5 py-0.5 text-[11.5px] font-semibold whitespace-nowrap relative">
                      <EditableText
                        value={doc.fullName}
                        onChange={(v) => onUpdateStaffField(doc.id, 'fullName', v)}
                      />
                      <button
                        type="button"
                        onClick={() => onDeleteStaff(doc.id)}
                        title="Supprimer"
                        className="no-print opacity-0 group-hover:opacity-100 absolute right-0.5 top-1/2 -translate-y-1/2 p-0.5 text-red-600 hover:bg-red-100 rounded"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </td>
                    <td className="border border-black px-1 py-0.5 text-[11px] font-medium text-center whitespace-nowrap">
                      <EditableText
                        value={doc.gradeLandscape}
                        onChange={(v) => onUpdateStaffField(doc.id, 'gradeLandscape', v)}
                      />
                    </td>
                    {renderStaffDaysCells(doc)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <OfficialLandscapeFooter config={config} onUpdateConfig={onUpdateConfig} />
        </section>
      )}

      {/* =====================================================================
          PDF 2 – PAGE 2: Paramédical Jour (08h-16h)
          ===================================================================== */}
      {(activeSubPage === 'all' || activeSubPage === 'p2') && (
        <section
          aria-label="PDF 2 Page 2 - Tableau Activité Paramédical Jour"
          className="a4-landscape-sheet shadow-xl border border-slate-300 px-[12mm] py-[10mm] flex flex-col justify-between font-pdf"
        >
          <div>
            <OfficialLandscapeHeader config={config} onUpdateConfig={onUpdateConfig} />

            <div className="my-2 text-center">
              <h2 className="text-[14.5px] font-bold tracking-tight text-black uppercase">
                <EditableText
                  value={config.pdf2Page2Title}
                  onChange={(v) => onUpdateConfig({ pdf2Page2Title: v })}
                />
              </h2>
            </div>

            <table className="w-full border-collapse border-[1.5px] border-black text-black">
              <thead>
                <tr>
                  <th
                    rowSpan={2}
                    className="border border-black bg-black text-white text-[11px] font-semibold w-[150px] px-1 text-center"
                  >
                    <EditableText
                      value={config.pdf2NameColHeader}
                      darkSurface
                      onChange={(v) => onUpdateConfig({ pdf2NameColHeader: v })}
                    />
                  </th>
                  <th
                    rowSpan={2}
                    className="border border-black bg-black text-white text-[11px] font-semibold w-[90px] px-1 text-center"
                  >
                    <EditableText
                      value={config.pdf2GradeColHeader}
                      darkSurface
                      onChange={(v) => onUpdateConfig({ pdf2GradeColHeader: v })}
                    />
                  </th>
                  {days.map((d) => (
                    <th
                      key={`dow-p2-${d.day}`}
                      className={`border border-black px-0.5 py-0.5 text-center text-[9px] font-bold min-w-[20px] max-w-[20px] ${
                        d.isBlackColumn ? 'bg-neutral-900 text-amber-300' : 'bg-black text-white'
                      }`}
                    >
                      {d.dow}
                    </th>
                  ))}
                </tr>
                <tr className="bg-[#EAEAEA] text-black text-[9.5px] font-bold leading-none h-[16px]">
                  {days.map((d) => (
                    <th
                      key={`num-p2-${d.day}`}
                      className={`border border-black px-0.5 py-0.5 text-center ${
                        d.isBlackColumn ? 'bg-neutral-800 text-white' : 'bg-[#EAEAEA] text-black'
                      }`}
                    >
                      {d.day}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {paramedicalDay.map((staff) => (
                  <tr key={staff.id} className="group h-[21px] hover:bg-amber-50/50">
                    <td className="border border-black px-1.5 py-0.5 text-[11px] font-semibold whitespace-nowrap relative">
                      <EditableText
                        value={staff.fullName}
                        onChange={(v) => onUpdateStaffField(staff.id, 'fullName', v)}
                      />
                      <button
                        type="button"
                        onClick={() => onDeleteStaff(staff.id)}
                        title="Supprimer"
                        className="no-print opacity-0 group-hover:opacity-100 absolute right-0.5 top-1/2 -translate-y-1/2 p-0.5 text-red-600 hover:bg-red-100 rounded"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </td>
                    <td className="border border-black px-1 py-0.5 text-[10.5px] font-medium text-center whitespace-nowrap">
                      <EditableText
                        value={staff.gradeLandscape}
                        onChange={(v) => onUpdateStaffField(staff.id, 'gradeLandscape', v)}
                      />
                    </td>
                    {renderStaffDaysCells(staff)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <OfficialLandscapeFooter config={config} onUpdateConfig={onUpdateConfig} />
        </section>
      )}

      {/* =====================================================================
          PDF 2 – PAGE 3: Paramédical Garde 16h (Groupes A–E)
          ===================================================================== */}
      {(activeSubPage === 'all' || activeSubPage === 'p3') && (
        <section
          aria-label="PDF 2 Page 3 - Tableau Activité Paramédical Garde 16h"
          className="a4-landscape-sheet shadow-xl border border-slate-300 px-[12mm] py-[8mm] flex flex-col justify-between font-pdf"
        >
          <div>
            <OfficialLandscapeHeader config={config} onUpdateConfig={onUpdateConfig} />

            <div className="my-1.5 text-center">
              <h2 className="text-[14.5px] font-bold tracking-tight text-black uppercase">
                <EditableText
                  value={config.pdf2Page3Title}
                  onChange={(v) => onUpdateConfig({ pdf2Page3Title: v })}
                />
              </h2>
            </div>

            <table className="w-full border-collapse border-[1.5px] border-black text-black">
              <thead>
                <tr>
                  <th
                    rowSpan={2}
                    className="border border-black bg-black text-white text-[10.5px] font-semibold w-[140px] px-1 text-center"
                  >
                    <EditableText
                      value={config.pdf2NameColHeader}
                      darkSurface
                      onChange={(v) => onUpdateConfig({ pdf2NameColHeader: v })}
                    />
                  </th>
                  <th
                    rowSpan={2}
                    className="border border-black bg-black text-white text-[10.5px] font-semibold w-[85px] px-1 text-center"
                  >
                    <EditableText
                      value={config.pdf2GradeColHeader}
                      darkSurface
                      onChange={(v) => onUpdateConfig({ pdf2GradeColHeader: v })}
                    />
                  </th>
                  <th
                    rowSpan={2}
                    className="border border-black bg-black text-white text-[10.5px] font-semibold w-[45px] px-0.5 text-center"
                  >
                    <EditableText
                      value={config.pdf2TeamColHeader}
                      darkSurface
                      onChange={(v) => onUpdateConfig({ pdf2TeamColHeader: v })}
                    />
                  </th>
                  {days.map((d) => (
                    <th
                      key={`dow-p3-${d.day}`}
                      className={`border border-black px-0.5 py-0.5 text-center text-[9px] font-bold min-w-[20px] max-w-[20px] ${
                        d.isBlackColumn ? 'bg-neutral-900 text-amber-300' : 'bg-black text-white'
                      }`}
                    >
                      {d.dow}
                    </th>
                  ))}
                </tr>
                <tr className="bg-[#EAEAEA] text-black text-[9.5px] font-bold leading-none h-[15px]">
                  {days.map((d) => (
                    <th
                      key={`num-p3-${d.day}`}
                      className={`border border-black px-0.5 py-0.5 text-center ${
                        d.isBlackColumn ? 'bg-neutral-800 text-white' : 'bg-[#EAEAEA] text-black'
                      }`}
                    >
                      {d.day}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {paramedicalGuard.map((staff) => (
                  <tr key={staff.id} className="group h-[17px] leading-none hover:bg-amber-50/50">
                    <td className="border border-black px-1.5 py-0 text-[10.5px] font-semibold whitespace-nowrap relative">
                      <EditableText
                        value={staff.fullName}
                        onChange={(v) => onUpdateStaffField(staff.id, 'fullName', v)}
                      />
                      <button
                        type="button"
                        onClick={() => onDeleteStaff(staff.id)}
                        title="Supprimer"
                        className="no-print opacity-0 group-hover:opacity-100 absolute right-0.5 top-1/2 -translate-y-1/2 p-0.5 text-red-600 hover:bg-red-100 rounded"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </td>
                    <td className="border border-black px-1 py-0 text-[10px] font-medium text-center whitespace-nowrap">
                      <EditableText
                        value={staff.gradeLandscape}
                        onChange={(v) => onUpdateStaffField(staff.id, 'gradeLandscape', v)}
                      />
                    </td>
                    <td className="border border-black px-0.5 py-0 text-[10.5px] font-bold text-center">
                      <EditableText
                        value={staff.teamGroup}
                        onChange={(v) => onUpdateStaffField(staff.id, 'teamGroup', v)}
                      />
                    </td>
                    {renderStaffDaysCells(staff)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <OfficialLandscapeFooter config={config} onUpdateConfig={onUpdateConfig} />
        </section>
      )}

      {/* =====================================================================
          PDF 2 – PAGE 4: Suite & Signatures 16h (Débordement & Validation)
          ===================================================================== */}
      {(activeSubPage === 'all' || activeSubPage === 'p4') && (
        <section
          aria-label="PDF 2 Page 4 - Suite & Signatures Garde 16h"
          className="a4-landscape-sheet shadow-xl border border-slate-300 px-[12mm] py-[14mm] flex flex-col justify-between font-pdf"
        >
          <div>
            <OfficialLandscapeHeader config={config} onUpdateConfig={onUpdateConfig} />

            <div className="mt-8 mb-6 text-center">
              <h2 className="text-[16px] font-bold tracking-tight text-black uppercase">
                TABLEAU D'ACTIVITÉ DU MOIS D'OCTOBRE 2026 | 16h – FEUILLE DE VALIDATION &amp; VISA
              </h2>
              <p className="text-[12.5px] text-slate-700 mt-1">
                Contrôle des rotations horaires des équipes de garde A, B, C, D, E et validation hiérarchique.
              </p>
            </div>

            {/* Summary statistics & team counts */}
            <div className="grid grid-cols-5 gap-3 max-w-4xl mx-auto my-6 text-center">
              {['A', 'B', 'C', 'D', 'E'].map((grp) => {
                const count = paramedicalGuard.filter((s) => s.teamGroup === grp).length;
                return (
                  <div key={grp} className="border-2 border-black p-3 bg-slate-50">
                    <div className="text-[14px] font-bold">ÉQUIPE {grp}</div>
                    <div className="text-[20px] font-bold text-slate-900 mt-1">{count}</div>
                    <div className="text-[11px] text-slate-600">Agents paramédicaux</div>
                  </div>
                );
              })}
            </div>

            <div className="border border-black p-4 text-[12px] leading-relaxed max-w-4xl mx-auto my-4 bg-white">
              <div className="font-bold mb-1">Règles d'attribution et de relève des postes :</div>
              <ul className="list-disc list-inside space-y-0.5 text-slate-800">
                <li>Cycle standard de garde sur 5 jours : <strong>Jour &rarr; Nuit &rarr; RE &rarr; RE &rarr; RE</strong>.</li>
                <li>La relève entre équipe montante et descendante s'effectue obligatoirement à poste fixe.</li>
                <li>Toute permutation doit faire l'objet d'un accord préalable écrit visé par le Surveillant Médical et le Médecin Chef.</li>
              </ul>
            </div>
          </div>

          <OfficialLandscapeFooter config={config} onUpdateConfig={onUpdateConfig} />
        </section>
      )}

      {/* =====================================================================
          PDF 2 – PAGE 5: Agents d'Hygiène (12h)
          ===================================================================== */}
      {(activeSubPage === 'all' || activeSubPage === 'p5') && (
        <section
          aria-label="PDF 2 Page 5 - Tableau Activité Agents d'Hygiène 12h"
          className="a4-landscape-sheet shadow-xl border border-slate-300 px-[12mm] py-[10mm] flex flex-col justify-between font-pdf"
        >
          <div>
            <OfficialLandscapeHeader config={config} onUpdateConfig={onUpdateConfig} />

            <div className="my-3 text-center">
              <h2 className="text-[15px] font-bold tracking-tight text-black uppercase">
                <EditableText
                  value={config.pdf2Page5Title}
                  onChange={(v) => onUpdateConfig({ pdf2Page5Title: v })}
                />
              </h2>
            </div>

            <table className="w-full border-collapse border-[1.5px] border-black text-black">
              <thead>
                <tr>
                  <th
                    rowSpan={2}
                    className="border border-black bg-black text-white text-[11px] font-semibold w-[160px] px-1 text-center"
                  >
                    <EditableText
                      value={config.pdf2NameColHeader}
                      darkSurface
                      onChange={(v) => onUpdateConfig({ pdf2NameColHeader: v })}
                    />
                  </th>
                  <th
                    rowSpan={2}
                    className="border border-black bg-black text-white text-[11px] font-semibold w-[100px] px-1 text-center"
                  >
                    <EditableText
                      value={config.pdf2GradeColHeader}
                      darkSurface
                      onChange={(v) => onUpdateConfig({ pdf2GradeColHeader: v })}
                    />
                  </th>
                  {days.map((d) => (
                    <th
                      key={`dow-p5-${d.day}`}
                      className={`border border-black px-0.5 py-0.5 text-center text-[9px] font-bold min-w-[20px] max-w-[20px] ${
                        d.isBlackColumn ? 'bg-neutral-900 text-amber-300' : 'bg-black text-white'
                      }`}
                    >
                      {d.dow}
                    </th>
                  ))}
                </tr>
                <tr className="bg-[#EAEAEA] text-black text-[9.5px] font-bold leading-none h-[16px]">
                  {days.map((d) => (
                    <th
                      key={`num-p5-${d.day}`}
                      className={`border border-black px-0.5 py-0.5 text-center ${
                        d.isBlackColumn ? 'bg-neutral-800 text-white' : 'bg-[#EAEAEA] text-black'
                      }`}
                    >
                      {d.day}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {hygieneStaff.map((staff) => (
                  <tr key={staff.id} className="group h-[32px] hover:bg-amber-50/50">
                    <td className="border border-black px-2 py-1 text-[12px] font-semibold whitespace-nowrap relative">
                      <EditableText
                        value={staff.fullName}
                        onChange={(v) => onUpdateStaffField(staff.id, 'fullName', v)}
                      />
                      <button
                        type="button"
                        onClick={() => onDeleteStaff(staff.id)}
                        title="Supprimer"
                        className="no-print opacity-0 group-hover:opacity-100 absolute right-1 top-1/2 -translate-y-1/2 p-0.5 text-red-600 hover:bg-red-100 rounded"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                    <td className="border border-black px-1.5 py-1 text-[11px] font-medium text-center whitespace-nowrap">
                      <EditableText
                        value={staff.gradeLandscape}
                        onChange={(v) => onUpdateStaffField(staff.id, 'gradeLandscape', v)}
                      />
                    </td>
                    {renderStaffDaysCells(staff)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <OfficialLandscapeFooter config={config} onUpdateConfig={onUpdateConfig} />
        </section>
      )}
    </div>
  );
};
