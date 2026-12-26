import { WiringGuideLayout } from "./WiringGuideLayout";
import { RightPins, Wire, ground, pinY } from "./RightPins";

const green = "#00734c";
const red = "#bb3025";
const connections = [
  { pin: 11, label: "DIN", color: green, y: 229, bend: 596 },
  { pin: 2, label: "GND", color: ground, y: 175, bend: 536 },
  { pin: 1, label: "5V", color: red, y: 121, bend: 476 },
];

export function NeoPixelWiringGuide() {
  return (
    <WiringGuideLayout title="8個のLEDをつなごう" diagram={NeoPixelDiagram}
      steps={[
        "矢印が1番から8番へ向くように置き、1番側の入力端子（DIN）を探そう。",
        "緑の線で右上から11番目のD8とDINをつなごう。",
        "黒い線で右上から2番目のGNDとGNDをつなごう。",
        "赤い線で右上から1番目の5Vと5Vをつなごう。",
        "できあがり！ 3本とも1番側につながっているか確認しよう。",
      ]}
      note="DINは色のデータの入口です。明るさの初期値は20%です。実機で安全に使える明るさの上限は未確認です。"
      details={{
        purpose: "ひとつずつ色や明るさを変えられる、小さなライトだよ。ここでは8個がならんでいるから、光が走ったり、にじ色になったりする作品も作れるよ。",
        parts: "白い四角の中には、赤・緑・青に光る小さなLEDと、光り方を決めるチップが入っているよ。LEDは電気を流すと光る部品だよ。",
        mechanism: "ボードが8個分の色の合図を送るよ。最初のチップは自分の分を受け取って、残りを次のチップにわたすんだ。チップが赤と緑のLEDをいっしょに光らせると、光がまざって黄色に見えるよ。",
      }}
    />
  );
}

export function NeoPixelDiagram({ step }: { step: number }) {
  return (
    <svg viewBox="0 0 1060 565" className="w-full min-w-[50rem] font-bold" fill={ground} textAnchor="middle" fontSize="18" role="img"
      aria-label="NeoPixelの1番側へ、右上から11番目のD8をDIN、2番目のGNDをGND、1番目の5Vを5Vにつなぐ">
      <RightPins connections={connections}/>
      <text x="814" y="32" fontSize="22">NeoPixel（8個）</text>
      <rect x="695" y="57" width="245" height="490" rx="18" fill="#193346"/>
      <text x="817" y="89" fill="white">入力側（1番側）</text>
      {connections.map(({pin,label,color,y,bend},i) => (
        <g key={pin} fill={color}>
          <circle cx="714" cy={y} r="11" stroke="white" strokeWidth="3"/>
          <rect x="740" y={y-18} width="175" height="36" rx="8" fill="white"/>
          <text x="827" y={y+6}>{label}</text>
          <text x="445" y={pinY(pin) - (pin === 2 ? 12 : 20)}>{["緑 D8","黒 GND","赤 5V"][i]}</text>
          {step > i && <Wire pin={pin} color={color} bend={bend} x={714} y={y} animate={step===i+1}/>}
        </g>
      ))}
      {Array.from({length:8},(_,i) => (
        <g key={i} transform={`translate(817 ${275+i*35})`}>
          <rect x="-35" y="-14" width="70" height="28" rx="5" fill="white"/>
          <circle r="10" fill="#ccdae1"/>
          <text x="60" y="6" fill="white">{i+1}</text>
        </g>
      ))}
      <path d="M974 275 V520 l-10 -14 m10 14 l10 -14" stroke={green} strokeWidth="5" fill="none"/>
      <text x="1018" y="400" fill={green}>1→8</text>
    </svg>
  );
}
