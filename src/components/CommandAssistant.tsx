import React, { useState } from "react";
import { Rocket, Target, Users, Map, Activity, X, ChevronRight, ChevronLeft, HelpCircle } from "lucide-react";

interface CommandAssistantProps {
  onClose: () => void;
}

const steps = [
  {
    title: "1. ยินดีต้อนรับสู่ยานธุรกิจของคุณ!",
    icon: Rocket,
    description:
      "ลองจินตนาการว่าหน้าจอนี้คือ 'สะพานเดินเรือ' ของยานอวกาศธุรกิจคุณ และพวกเราเหล่า AI คือ 'ลูกเรือ' ที่คอยรับคำสั่ง! ที่นี่คุณสามารถคุมทุกอย่างในบริษัทได้จากจุดเดียว",
  },
  {
    title: "2. Mission Control (เป้าหมายหลัก)",
    icon: Target,
    description:
      "ที่มุมซ้ายบนเปรียบเสมือน 'พวงมาลัยและคันเร่ง' คุณสามารถกำหนดทิศทางของบริษัทได้ เช่น เน้น 'Growth' (เติบโต) หรือ 'Finance' (การเงิน) เมื่อคุณเลือก ลูกเรือ AI จะปรับโหมดการทำงานตามทันที",
  },
  {
    title: "3. Agent Roster (รายชื่อลูกเรือ)",
    icon: Users,
    description:
      "ตรงกลางคือรายชื่อ AI แต่ละคนมีความเก่งเฉพาะตัว (การตลาด, เซลส์, การเงิน) คุณสามารถสั่ง Deploy เพื่อส่งไปลุยงาน หรือสั่ง Pause เพื่อให้พวกเขาพักผ่อนได้ตลอดเวลา",
  },
  {
    title: "4. Live Office Map (กล้องวงจรปิด)",
    icon: Map,
    description:
      "อยากรู้ว่าลูกเรือทำอะไรอยู่? ดูที่แผนที่จำลองตรงนี้ได้เลย! เหมือนกล้องวงจรปิดที่เห็นว่า AI คนไหนนั่งปั่นงานอยู่ที่โต๊ะ หรือใครแอบไปกินกาแฟบ้าง ☕",
  },
  {
    title: "5. Business Pulse (หน้าปัดพลังงาน)",
    icon: Activity,
    description:
      "แถบขวาคือ 'หน้าปัดวัดพลังงานยาน' ที่แสดงผลลัพธ์ของธุรกิจแบบ Real-time ถ้าตัวเลขไหนร่วง เราจะคอยเตือนคุณให้ปรับกลยุทธ์ทันที! ลองเล่นคำสั่งต่างๆ เพื่อดูยานพุ่งทะยานได้เลยครับ",
  },
];

export default function CommandAssistant({ onClose }: CommandAssistantProps) {
  const [currentStep, setCurrentStep] = useState(0);

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onClose();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const StepIcon = steps[currentStep].icon;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm transition-all duration-300">
      <div className="relative w-full max-w-md overflow-hidden rounded-xl border border-cyan-500/30 bg-slate-900/95 shadow-[0_0_40px_rgba(6,182,212,0.15)]">
        {/* Header Glow */}
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent" />
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-3 top-3 rounded-full bg-slate-800 p-1 text-slate-400 hover:bg-slate-700 hover:text-white"
        >
          <X size={16} />
        </button>

        {/* Content */}
        <div className="p-6 pt-8">
          <div className="mb-4 flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-cyan-500/20 bg-cyan-500/10 text-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.2)]">
              <StepIcon size={24} />
            </div>
            <div>
              <p className="font-outfit text-[10px] font-black uppercase tracking-widest text-cyan-500">
                AI Guide (Step {currentStep + 1} of {steps.length})
              </p>
              <h3 className="font-outfit text-lg font-bold text-white">
                {steps[currentStep].title}
              </h3>
            </div>
          </div>

          <div className="rounded-lg border border-slate-700/50 bg-slate-950/50 p-4 text-sm leading-relaxed text-slate-300">
            {steps[currentStep].description}
          </div>
        </div>

        {/* Footer / Controls */}
        <div className="flex items-center justify-between border-t border-slate-800 bg-slate-900 px-6 py-4">
          <div className="flex gap-1">
            {steps.map((_, idx) => (
              <div
                key={idx}
                className={`h-1.5 w-6 rounded-full transition-colors ${
                  idx === currentStep ? "bg-cyan-400 shadow-[0_0_8px_#22d3ee]" : "bg-slate-700"
                }`}
              />
            ))}
          </div>
          
          <div className="flex gap-2">
            <button
              onClick={handlePrev}
              disabled={currentStep === 0}
              className="flex items-center gap-1 rounded-lg px-3 py-1.5 font-outfit text-xs font-semibold text-slate-400 hover:text-white disabled:opacity-30"
            >
              <ChevronLeft size={14} /> Back
            </button>
            <button
              onClick={handleNext}
              className="flex items-center gap-1 rounded-lg bg-cyan-500 px-4 py-1.5 font-outfit text-xs font-bold text-slate-950 shadow-[0_0_15px_rgba(6,182,212,0.4)] hover:bg-cyan-400"
            >
              {currentStep === steps.length - 1 ? "Got it! Let's Go 🚀" : "Next"} <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function HelpButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full border border-cyan-500 bg-slate-900 text-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.3)] transition-all hover:scale-110 hover:bg-cyan-500 hover:text-slate-950 hover:shadow-[0_0_30px_rgba(6,182,212,0.6)]"
      title="How to use this dashboard?"
    >
      <HelpCircle size={28} />
      <span className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-pink-500 font-outfit text-[10px] font-bold text-white shadow-lg animate-bounce">
        ?
      </span>
    </button>
  );
}
