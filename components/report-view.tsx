'use client';

import React, { useState } from 'react';
import { BusinessPlan } from '../lib/schema';
import { Printer, RotateCcw } from 'lucide-react';
import { cn } from '../lib/utils';
import { format } from 'date-fns';

interface ReportViewProps {
  data: BusinessPlan;
  resetAnalysis: () => void;
}

const SECTIONS = [
  { id: '1', title: '인사이트 통합', subtitle: 'Insight Integration' },
  { id: '2', title: '전략적 포지셔닝', subtitle: 'Positioning' },
  { id: '3', title: '전략 목표 (OKR)', subtitle: 'Objectives' },
  { id: '4', title: '비즈니스 모델', subtitle: 'Business Model' },
  { id: '5', title: '전략 로드맵', subtitle: 'Roadmap' },
  { id: '6', title: '실행 전략', subtitle: 'Execution' },
  { id: '7', title: '조기경보 시스템', subtitle: 'Early Warning' },
  { id: '8', title: '검증 & 피벗', subtitle: 'Validation' },
  { id: '9', title: '운영 체계', subtitle: 'Operating System' },
] as const;

export default function ReportView({ data, resetAnalysis }: ReportViewProps) {
  const [activeTab, setActiveTab] = useState<string>('all');

  const handlePrint = () => window.print();

  return (
    <div className="flex flex-col lg:flex-row bg-white min-h-[800px] shadow-lg border border-gray-200">
      {/* Sidebar Navigation */}
      <aside className="w-full lg:w-64 flex-shrink-0 bg-[#f9f9f9] border-r border-gray-200 no-print">
        <div className="p-4 border-b border-black bg-white sticky top-0 z-10">
          <h3 className="font-bold text-lg">목차 (Contents)</h3>
        </div>
        <nav className="flex flex-row lg:flex-col overflow-x-auto lg:overflow-visible">
          <button
             onClick={() => setActiveTab('all')}
             className={cn(
               "w-full text-left px-5 py-4 border-b border-gray-200 hover:bg-gray-100 transition-colors whitespace-nowrap lg:whitespace-normal",
               activeTab === 'all' ? 'bg-[#fff0e6] text-[#f37321] font-bold border-l-4 border-l-[#f37321]' : 'text-gray-700 font-medium'
             )}
          >
            <span className="block text-sm">전체 리포트 보기</span>
          </button>
          {SECTIONS.map((section, idx) => (
            <button
              key={section.id}
              onClick={() => setActiveTab(section.id)}
              className={cn(
                "w-full text-left px-5 py-3 border-b border-gray-100 hover:bg-gray-50 transition-colors group whitespace-nowrap lg:whitespace-normal",
                activeTab === section.id
                  ? 'bg-white text-[#f37321] font-bold border-l-4 border-l-[#f37321]'
                  : 'text-gray-600 border-l-4 border-l-transparent'
              )}
            >
              <span className="text-[10px] text-gray-400 block mb-0.5 group-hover:text-[#f37321]">SECTION {idx + 1}</span>
              <span className="block text-sm">{section.title}</span>
            </button>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-12">
        <header className="border-b-4 border-black pb-6 mb-10">
           <div className="flex justify-between items-start mb-4">
              <span className="text-[#f37321] text-xs font-bold uppercase tracking-wider">Business Strategy Report</span>
              <div className="flex gap-4 text-gray-400 no-print">
                 <button onClick={handlePrint} className="hover:text-black flex items-center gap-1 text-xs">
                    <Printer size={16} /> Print
                 </button>
                 <button onClick={resetAnalysis} className="hover:text-[#f37321] flex items-center gap-1 text-xs font-medium">
                    <RotateCcw size={16} /> 새로운 분석
                 </button>
              </div>
           </div>
           <h1 className="text-3xl md:text-5xl font-black text-[#111] leading-tight mb-4 break-keep">
             {data.insightIntegration?.coreProblem?.problem || "비즈니스 전략 실행 계획서"}
           </h1>
           <div className="flex flex-col md:flex-row md:items-center text-sm text-gray-500 gap-2 md:gap-6 font-medium">
              <span>작성일: {format(new Date(), 'yyyy.MM.dd')}</span>
              <span className="hidden md:inline">|</span>
              <span>작성자: BizStrategist AI</span>
           </div>
        </header>

        {/* Content Renderers */}
        <div className="space-y-16">
          {/* Section 1: Insight */}
          {(activeTab === 'all' || activeTab === '1') && (
            <Section title={SECTIONS[0].title} subtitle={SECTIONS[0].subtitle}>
               <div className="flex flex-col md:flex-row gap-8 mb-8">
                  <div className="md:w-2/3 space-y-4">
                     <h3 className="text-xl font-bold border-l-4 border-[#f37321] pl-3">핵심 문제 정의</h3>
                     <div className="bg-[#fdfdfd] border border-gray-200 p-6">
                        <p className="text-lg font-bold mb-4">"{data.insightIntegration?.coreProblem?.problem}"</p>
                        <p className="text-sm text-gray-600"><strong>이유:</strong> {data.insightIntegration?.coreProblem?.reason}</p>
                        <div className="mt-4 bg-gray-50 p-2 text-xs font-medium text-gray-500">
                          시장 위치: {data.insightIntegration?.coreProblem?.marketPosition}
                        </div>
                     </div>
                  </div>
                  <div className="md:w-1/3">
                    <h3 className="text-sm font-bold text-gray-500 mb-2 uppercase">Key Drivers</h3>
                    <ul className="divide-y divide-black border-t border-black">
                      <ListItem label="기술" value={data.insightIntegration?.keyDrivers?.technology} />
                      <ListItem label="규제" value={data.insightIntegration?.keyDrivers?.regulation} />
                      <ListItem label="고객" value={data.insightIntegration?.keyDrivers?.customerChange} />
                      <ListItem label="경쟁" value={data.insightIntegration?.keyDrivers?.competitionStructure} />
                    </ul>
                  </div>
               </div>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                 <div className="bg-blue-50/50 p-4 border border-blue-100">
                   <h4 className="text-blue-800 font-bold text-sm mb-2">기회 (Leverage)</h4>
                   <ul className="list-disc pl-4 text-xs text-gray-700 space-y-1">
                     {data.insightIntegration?.opportunityThreat?.leveragePoints?.map((pt, i) => <li key={i}>{pt}</li>)}
                   </ul>
                 </div>
                 <div className="bg-red-50/50 p-4 border border-red-100">
                   <h4 className="text-red-800 font-bold text-sm mb-2">위협 (Vulnerability)</h4>
                   <ul className="list-disc pl-4 text-xs text-gray-700 space-y-1">
                     {data.insightIntegration?.opportunityThreat?.vulnerabilityPoints?.map((pt, i) => <li key={i}>{pt}</li>)}
                   </ul>
                 </div>
               </div>
            </Section>
          )}

          {/* Section 2: Positioning */}
          {(activeTab === 'all' || activeTab === '2') && (
            <Section title={SECTIONS[1].title} subtitle={SECTIONS[1].subtitle}>
              <div className="grid grid-cols-1 md:grid-cols-3 border border-gray-300 divide-y md:divide-y-0 md:divide-x divide-gray-300 mb-8">
                <StatBox label="Primary Target" value={data.strategicPositioning?.targetSegment?.primary} highlight />
                <StatBox label="Secondary Target" value={data.strategicPositioning?.targetSegment?.secondary} />
                <StatBox label="Market Size" value={data.strategicPositioning?.targetSegment?.marketSize} />
              </div>
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                   <SubHeader title="Pain-Dream-Gain" />
                   <table className="w-full text-sm border-t-2 border-black">
                      <tbody className="divide-y divide-gray-200">
                         <tr><td className="bg-gray-50 p-3 font-bold w-20">Pain</td><td className="p-3">{data.strategicPositioning?.painDreamGain?.pain}</td></tr>
                         <tr><td className="bg-gray-50 p-3 font-bold">Dream</td><td className="p-3">{data.strategicPositioning?.painDreamGain?.dream}</td></tr>
                         <tr><td className="bg-gray-50 p-3 font-bold text-[#f37321]">Gain</td><td className="p-3 font-bold">{data.strategicPositioning?.painDreamGain?.gain}</td></tr>
                      </tbody>
                   </table>
                </div>
                <div>
                  <SubHeader title="Differentiation" />
                  <div className="bg-[#fffcf0] border border-orange-200 p-5 space-y-3">
                     <p className="font-bold text-sm">Value Prop: <span className="font-normal block mt-1 text-gray-700">{data.strategicPositioning?.differentiation?.valueProposition}</span></p>
                     <p className="font-bold text-sm mt-4">Moat: <span className="font-normal block mt-1 text-gray-700">{data.strategicPositioning?.differentiation?.irreplaceableFactor}</span></p>
                  </div>
                </div>
              </div>
            </Section>
          )}

          {/* Section 3: OKR */}
          {(activeTab === 'all' || activeTab === '3') && (
            <Section title={SECTIONS[2].title} subtitle={SECTIONS[2].subtitle}>
              <div className="space-y-6">
                {data.strategicGoals?.objectives?.map((obj, idx) => (
                  <div key={idx} className="border border-gray-200 shadow-sm">
                    <div className="bg-[#111] text-white px-4 py-2 text-sm font-bold">Objective {idx + 1}</div>
                    <div className="p-5">
                      <h4 className="text-lg font-bold mb-4">{obj.objective}</h4>
                      <div className="bg-gray-50 p-4 border-l-4 border-[#f37321]">
                        <div className="text-[10px] text-gray-400 font-bold uppercase mb-2">Key Results</div>
                        <ul className="space-y-2">
                          {obj.keyResults?.map((kr, kIdx) => (
                            <li key={kIdx} className="text-sm flex items-start gap-2">
                              <span className="text-[#f37321] font-bold">✓</span> {kr}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                 <div className="border border-gray-200 p-4">
                    <div className="text-xs font-bold text-gray-400 uppercase">Leading Indicator</div>
                    <div className="text-sm font-medium">{data.strategicGoals?.kpiStructure?.leadingIndicator}</div>
                 </div>
                 <div className="border border-gray-200 p-4">
                    <div className="text-xs font-bold text-gray-400 uppercase">Lagging Indicator</div>
                    <div className="text-sm font-medium">{data.strategicGoals?.kpiStructure?.laggingIndicator}</div>
                 </div>
              </div>
            </Section>
          )}

          {/* Section 4: Business Model */}
          {(activeTab === 'all' || activeTab === '4') && (
            <Section title={SECTIONS[3].title} subtitle={SECTIONS[3].subtitle}>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                 <div className="border border-gray-300">
                    <div className="bg-gray-100 p-2 text-center text-xs font-bold uppercase border-b border-gray-300">Revenue Model</div>
                    <div className="p-6 space-y-4">
                       <div>
                          <span className="text-xs text-gray-500 font-bold uppercase block">Primary</span>
                          <span className="text-lg font-bold text-[#f37321]">{data.businessModel?.revenueModel?.primarySource}</span>
                       </div>
                       <div className="border-t border-dashed border-gray-200 pt-2">
                          <span className="text-xs text-gray-500 font-bold uppercase block">Secondary</span>
                          <span className="text-sm">{data.businessModel?.revenueModel?.secondarySource}</span>
                       </div>
                    </div>
                 </div>
                 <div className="border border-gray-300">
                    <div className="bg-gray-100 p-2 text-center text-xs font-bold uppercase border-b border-gray-300">Cost Structure</div>
                    <div className="p-6 space-y-4">
                       <ListItem label="Fixed Cost" value={data.businessModel?.costStructure?.fixedCost} />
                       <ListItem label="Variable Cost" value={data.businessModel?.costStructure?.variableCost} />
                    </div>
                 </div>
              </div>
              <SubHeader title="MVP Features" />
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                 <FeatureList title="Must Have" items={data.businessModel?.mvpFeatureSet?.mustHave} color="border-red-500" />
                 <FeatureList title="Should Have" items={data.businessModel?.mvpFeatureSet?.shouldHave} color="border-orange-400" />
                 <FeatureList title="Could Have" items={data.businessModel?.mvpFeatureSet?.couldHave} color="border-yellow-400" />
                 <FeatureList title="Won't Have" items={data.businessModel?.mvpFeatureSet?.wontHave} color="border-gray-300" />
              </div>
            </Section>
          )}

          {/* Section 5: Roadmap */}
          {(activeTab === 'all' || activeTab === '5') && (
             <Section title={SECTIONS[4].title} subtitle={SECTIONS[4].subtitle}>
                <div className="border-t-2 border-black">
                   {['Q1', 'Q2', 'Q3', 'Q4'].map((q) => {
                      const items = data.strategyRoadmap?.annualRoadmap?.[q.toLowerCase() as 'q1'|'q2'|'q3'|'q4'] || [];
                      return (
                         <div key={q} className="flex flex-col md:flex-row border-b border-gray-200">
                            <div className="w-full md:w-24 bg-gray-50 p-4 flex items-center justify-center md:justify-start">
                               <span className="text-2xl font-black text-gray-300">{q}</span>
                            </div>
                            <div className="flex-1 p-4">
                               <ul className="space-y-1">
                                  {items.map((item, i) => (
                                     <li key={i} className="flex items-start gap-2 text-sm">
                                        <span className="w-1.5 h-1.5 bg-[#f37321] rounded-full mt-1.5 flex-shrink-0"></span>
                                        {item}
                                     </li>
                                  ))}
                               </ul>
                            </div>
                         </div>
                      );
                   })}
                </div>
                {data.strategyRoadmap?.alternatives?.scenarioB && (
                  <div className="mt-6 bg-orange-50 p-4 border border-orange-100 flex gap-3">
                     <span className="bg-[#f37321] text-white text-[10px] px-2 py-0.5 h-fit font-bold rounded-sm">Plan B</span>
                     <p className="text-sm text-gray-800">{data.strategyRoadmap.alternatives.scenarioB}</p>
                  </div>
                )}
             </Section>
          )}

          {/* Section 6: Execution */}
          {(activeTab === 'all' || activeTab === '6') && (
             <Section title={SECTIONS[5].title} subtitle={SECTIONS[5].subtitle}>
                <div className="overflow-x-auto">
                   <table className="w-full text-sm text-left border-t-2 border-black">
                      <thead className="bg-gray-100 text-gray-700 font-bold uppercase text-xs">
                         <tr>
                            <th className="px-4 py-3">Task</th>
                            <th className="px-4 py-3 w-24">Owner</th>
                            <th className="px-4 py-3 w-24">Deadline</th>
                            <th className="px-4 py-3 w-32">Goal</th>
                         </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                         {data.executionBlueprint?.actionItems?.map((item, i) => (
                            <tr key={i} className="hover:bg-gray-50">
                               <td className="px-4 py-3 font-medium">{item.task}</td>
                               <td className="px-4 py-3 text-gray-500">{item.owner}</td>
                               <td className="px-4 py-3 text-gray-500">{item.deadline}</td>
                               <td className="px-4 py-3 text-[#f37321]">{item.goal}</td>
                            </tr>
                         ))}
                      </tbody>
                   </table>
                </div>
             </Section>
          )}

          {/* Section 7: Early Warning */}
          {(activeTab === 'all' || activeTab === '7') && (
             <Section title={SECTIONS[6].title} subtitle={SECTIONS[6].subtitle}>
                <div className="grid gap-4">
                   {data.earlyWarningSystem?.leadingIndicators?.map((ind, i) => (
                      <div key={i} className="border border-gray-200 p-4 flex flex-col md:flex-row items-center gap-4">
                         <div className="font-bold text-sm w-full md:w-1/3">{ind.name}</div>
                         <div className="flex-1 grid grid-cols-3 gap-2 text-center text-xs">
                            <div className="bg-gray-50 p-2">
                               <span className="text-gray-400 block uppercase text-[10px]">Baseline</span>
                               {ind.baseline}
                            </div>
                            <div className="bg-red-50 p-2 text-red-700 font-bold">
                               <span className="text-red-300 block uppercase text-[10px]">Trigger</span>
                               {ind.upperTrigger}
                            </div>
                            <div className="bg-blue-50 p-2 text-blue-800">
                               <span className="text-blue-300 block uppercase text-[10px]">Action</span>
                               {ind.response}
                            </div>
                         </div>
                      </div>
                   ))}
                </div>
             </Section>
          )}

           {/* Section 8: Validation */}
           {(activeTab === 'all' || activeTab === '8') && (
             <Section title={SECTIONS[7].title} subtitle={SECTIONS[7].subtitle}>
                <div className="bg-[#f9f9f9] border border-gray-200 p-6">
                   <h3 className="font-bold text-lg mb-4">🧪 실험 설계 (Experiment)</h3>
                   <div className="space-y-3 text-sm">
                      <div className="flex gap-4">
                         <span className="font-bold w-20 shrink-0 text-gray-500">Hypothesis</span>
                         <p>{data.validationPivot?.experiment?.hypothesis}</p>
                      </div>
                      <div className="flex gap-4">
                         <span className="font-bold w-20 shrink-0 text-gray-500">Metric</span>
                         <p>{data.validationPivot?.experiment?.metric}</p>
                      </div>
                      <div className="flex gap-4">
                         <span className="font-bold w-20 shrink-0 text-gray-500">Criteria</span>
                         <p className="text-[#f37321] font-bold">{data.validationPivot?.resultSummary?.decision}</p>
                      </div>
                   </div>
                </div>
             </Section>
          )}

           {/* Section 9: Operating System */}
           {(activeTab === 'all' || activeTab === '9') && (
             <Section title={SECTIONS[8].title} subtitle={SECTIONS[8].subtitle}>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                   <div className="border border-gray-200 p-4">
                      <div className="text-xs font-bold text-gray-400 uppercase mb-2">Review Cycle</div>
                      <div className="font-bold">{data.strategicOperatingSystem?.annualManagement?.reviewPoint}</div>
                   </div>
                   <div className="border border-gray-200 p-4">
                      <div className="text-xs font-bold text-gray-400 uppercase mb-2">Update Routine</div>
                      <div className="font-bold">{data.strategicOperatingSystem?.updateRoutine?.cycle}</div>
                   </div>
                   <div className="border border-gray-200 p-4">
                      <div className="text-xs font-bold text-gray-400 uppercase mb-2">Decision Flow</div>
                      <div className="font-bold">{data.strategicOperatingSystem?.organizationalLearning?.decisionFlow}</div>
                   </div>
                </div>
             </Section>
          )}
        </div>
      </main>
    </div>
  );
}

// Sub-components for UI consistency
const Section = ({ title, subtitle, children }: { title: string, subtitle: string, children: React.ReactNode }) => (
  <section className="print-break scroll-mt-20" id={`sec-${title}`}>
    <div className="flex items-end gap-3 mb-6 pb-2 border-b-2 border-[#111]">
       <h2 className="text-2xl font-black text-[#111] tracking-tight">{title}</h2>
       <span className="text-sm font-bold text-[#f37321] mb-1">{subtitle}</span>
    </div>
    {children}
  </section>
);

const ListItem = ({ label, value }: { label: string, value: string }) => (
  <li className="flex justify-between items-center py-3 text-sm">
     <span className="font-bold text-gray-600">{label}</span>
     <span className="text-right max-w-[60%] font-medium">{value}</span>
  </li>
);

const StatBox = ({ label, value, highlight }: { label: string, value: string, highlight?: boolean }) => (
  <div className="p-6 text-center bg-gray-50">
     <div className="text-gray-500 text-xs font-bold uppercase mb-2">{label}</div>
     <div className={cn("text-lg font-bold leading-tight", highlight ? "text-[#f37321]" : "text-gray-800")}>{value}</div>
  </div>
);

const SubHeader = ({ title }: { title: string }) => (
  <h3 className="text-lg font-bold text-[#111] mb-3 flex items-center gap-2">
     <span className="w-1 h-4 bg-[#f37321]"></span>
     {title}
  </h3>
);

const FeatureList = ({ title, items, color }: { title: string, items?: string[], color: string }) => (
  <div className={cn("border-t-4 bg-white p-3 border-x border-b border-gray-100", color)}>
     <h4 className="font-bold text-xs mb-2 uppercase text-gray-500">{title}</h4>
     <ul className="list-disc pl-3 space-y-1">
        {items?.map((item, i) => (
           <li key={i} className="text-[11px] leading-snug text-gray-700">{item}</li>
        ))}
     </ul>
  </div>
);
