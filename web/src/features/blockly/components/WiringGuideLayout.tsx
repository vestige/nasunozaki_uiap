import { useEffect, useState, type ComponentType } from "react";

type Props = {
  title: string;
  steps: string[];
  diagram: ComponentType<{ step: number }>;
  details: { purpose: string; parts: string; mechanism: string };
  note?: string;
};

export function WiringGuideLayout({ title, steps, diagram: Diagram, details, note }: Props) {
  const last = steps.length - 1;
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      setStep(step + 1);
      if (step + 1 === last) setPlaying(false);
    }, 3900);
    return () => window.clearTimeout(timer);
  }, [step, playing]);

  function go(to: number) {
    setPlaying(false);
    setStep(to);
  }

  return (
    <section aria-label={title} className="mx-auto max-w-[70rem]">
      <h3 className="text-2xl font-black">{title}</h3>
      <p role="note" className="alert alert-warning my-4 font-bold">配線する前に、USBを抜いてください。</p>
      <div className="flex flex-wrap gap-2">
        <button className="btn btn-outline min-h-12 text-base" disabled={!step} onClick={() => go(step - 1)}>← 前へ</button>
        <button className="btn btn-primary min-h-12 text-base" onClick={() => go(step === last ? 0 : step + 1)}>{step === last ? "最初に戻る" : "次へ →"}</button>
        <button className="btn btn-outline min-h-12 text-base" onClick={() => {
          if (step === last) setStep(0);
          setPlaying(!playing);
        }}>{playing ? "Ⅱ 一時停止" : "▶ 自動再生"}</button>
        <button className="btn btn-outline min-h-12 text-base" onClick={() => go(last)}>完成図を見る</button>
      </div>
      <p role="status" className="my-3 rounded-box bg-base-200 p-3 text-lg font-bold">{step + 1} / {steps.length}　{steps[step]}</p>
      <div className="overflow-x-auto rounded-box bg-white">
        <style>{`
        @media (prefers-reduced-motion: no-preference) {
          .wiring-drop { animation: wiring-drop 1s ease-out }
          .wiring-draw { stroke-dasharray: 1; animation: wiring-draw 1.25s ease-in-out }
          @keyframes wiring-drop { from { transform: translateY(-115px); opacity: .2 } }
          @keyframes wiring-draw { from { stroke-dashoffset: 1 } to { stroke-dashoffset: 0 } }
        }
      `}</style>
        <Diagram step={step} />
      </div>
      {note && <p className="my-3">{note}</p>}
      <details className="mt-3 rounded-box bg-base-200 p-3">
        <summary className="cursor-pointer font-bold">しくみ・くわしい説明</summary>
        <dl className="mt-4 grid gap-5 text-base leading-8 lg:grid-cols-3">
          {[
            ["どんなもの？", details.purpose],
            ["何でできているの？", details.parts],
            ["どうして動くの？", details.mechanism],
          ].map(([question, answer]) => (
            <div key={question}>
              <dt className="text-lg font-black">{question}</dt>
              <dd className="mt-1">{answer}</dd>
            </div>
          ))}
        </dl>
      </details>
    </section>
  );
}
