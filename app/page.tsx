'use client';

import React, { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { Upload, FileText, Loader2 } from 'lucide-react';
import { BusinessPlan } from '../lib/schema';
import ReportView from '../components/report-view';
import { cn } from '../lib/utils';

const LOADING_STEPS = [
  "자료 분석 중 (Analyzing)...",
  "전략 수립 중 (Strategizing)...",
  "보고서 작성 중 (Drafting)...",
];

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<BusinessPlan | null>(null);
  const [loadingStep, setLoadingStep] = useState(0);

  const { register, handleSubmit, setValue, watch } = useForm<{ textInput: string }>();
  const textInput = watch('textInput');

  // API Mutation
  const mutation = useMutation({
    mutationFn: async (payload: { inputData: string, mimeType: string }) => {
      const res = await fetch('/app/api/generate', { // Note: In real nextjs, path is /api/generate
        method: 'POST',
        body: JSON.stringify(payload),
        headers: { 'Content-Type': 'application/json' }
      });
      if (!res.ok) throw new Error('Failed to generate plan');
      return res.json() as Promise<BusinessPlan>;
    },
    onMutate: () => {
      // Start loading step cycle
      const interval = setInterval(() => {
        setLoadingStep(prev => (prev + 1) % LOADING_STEPS.length);
      }, 3000);
      return { interval };
    },
    onSuccess: (data, variables, context) => {
      setResult(data);
      clearInterval((context as any).interval);
    },
    onError: (error, variables, context) => {
      clearInterval((context as any).interval);
      alert(error.message);
    }
  });

  const onSubmit = async () => {
    if (!file && !textInput) return;

    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const base64 = (e.target?.result as string).split(',')[1];
        const mimeType = file.type === 'application/pdf' ? 'application/pdf' : 'text/plain';
        mutation.mutate({ inputData: base64, mimeType });
      };
      reader.readAsDataURL(file);
    } else {
      mutation.mutate({ inputData: textInput, mimeType: 'text/plain' });
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) setFile(e.target.files[0]);
  };

  if (result) {
    return <ReportView data={result} resetAnalysis={() => setResult(null)} />;
  }

  return (
    <div className="min-h-screen bg-white flex flex-col font-sans text-[#111]">
      <header className="bg-white border-b-2 border-black">
        <div className="max-w-[1280px] mx-auto py-5 px-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <span className="bg-[#f37321] text-white font-black text-2xl px-2 py-1">AI</span>
            <div className="flex flex-col">
              <h1 className="text-3xl font-black text-black tracking-tighter leading-none">BizStrategist</h1>
              <span className="text-[10px] text-gray-500 tracking-widest font-bold">INTELLIGENT BUSINESS PLANNING</span>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 py-12 md:py-20 flex flex-col items-center justify-center">
        <div className="w-full max-w-4xl text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-black mb-6 tracking-tight">
            성공적인 비즈니스의 시작,<br/> 
            <span className="text-[#f37321]">AI 전략 리포트</span>로 완성하다
          </h2>
          <p className="text-lg text-gray-600 font-medium">
            Next.js 기반의 강력한 분석 엔진이 즉시 전략을 수립합니다.
          </p>
        </div>

        <div className="w-full max-w-4xl bg-white border border-gray-300 shadow-xl p-8 md:p-12 relative">
           <div className="flex items-center gap-2 mb-6">
              <div className="w-1 h-6 bg-[#f37321]"></div>
              <h3 className="text-xl font-bold">자료 업로드 (Upload)</h3>
           </div>

           <div className="border-2 border-dashed border-gray-300 bg-gray-50 p-12 text-center hover:bg-white hover:border-[#f37321] transition-all cursor-pointer group relative">
             <input 
               type="file" 
               onChange={handleFileChange} 
               accept=".txt,.pdf"
               className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
             />
             {file ? (
               <div className="flex flex-col items-center text-[#111]">
                 <FileText size={56} className="mb-4 text-[#f37321]" />
                 <span className="font-bold text-xl border-b-2 border-[#f37321] pb-1 mb-2">{file.name}</span>
               </div>
             ) : (
               <div className="flex flex-col items-center text-gray-400 group-hover:text-[#111]">
                 <Upload size={56} className="mb-4 group-hover:text-[#f37321] transition-colors" />
                 <span className="font-bold text-xl text-black mb-2">Click or Drag to Upload</span>
                 <span className="text-sm">PDF, TXT Supported</span>
               </div>
             )}
           </div>

           {!file && (
             <div className="mt-8">
               <textarea 
                 {...register('textInput')}
                 className="w-full h-32 p-4 border border-gray-300 focus:border-[#f37321] outline-none resize-none text-sm placeholder:text-gray-300"
                 placeholder="직접 텍스트 입력 가능"
               ></textarea>
             </div>
           )}

           <button
             onClick={handleSubmit(onSubmit)}
             disabled={mutation.isPending || (!file && !textInput)}
             className={cn(
               "w-full mt-8 py-5 text-white font-bold text-xl transition-all shadow-md",
               mutation.isPending || (!file && !textInput)
                 ? 'bg-gray-400 cursor-not-allowed' 
                 : 'bg-[#f37321] hover:bg-[#d95e0e] hover:shadow-lg'
             )}
           >
             {mutation.isPending ? (
               <div className="flex flex-col items-center justify-center">
                 <div className="flex items-center gap-3">
                   <Loader2 className="animate-spin" size={24} /> 
                   <span>{LOADING_STEPS[loadingStep]}</span>
                 </div>
               </div>
             ) : '전략 리포트 생성하기'}
           </button>
        </div>
      </main>
    </div>
  );
}