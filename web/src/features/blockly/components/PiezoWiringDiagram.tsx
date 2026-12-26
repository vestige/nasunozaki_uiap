import { ground, RightPins, Wire } from "./RightPins";

const blue = "#0076ba";
const connections = [{pin:2,color:ground}, {pin:6,color:blue}];
const y = (row: number) => 101 + 46 * row;
const x = (column: number) => 586 + 46 * column;

export function PiezoWiringDiagram({step}: {step: number}) {
  return (
    <svg viewBox="0 0 1060 565" className="w-full min-w-[50rem] font-bold" fill={ground} textAnchor="middle" fontSize="18" role="img"
      aria-label="ブレッドボード左半分のe2とe4にスピーカー、c4とc8に1kΩの抵抗。GNDからa2、D6からa8へ配線">
      <RightPins connections={connections}/>
      <text x="795" y="32" fontSize="22">スピーカーとブレッドボード</text>
      <rect x="524" y="57" width="518" height="490" rx="20" fill="#edf1f3"/>
      <text x="680" y="91">左半分を拡大</text>
      <rect x="814" y="106" width="40" height="420" rx="8" fill="#cbd6de"/>
      <text x="834" y="91" fontSize="15">中央の溝 ↓</text>
      {[2,4,8].map(r => <rect key={r} x={x(0)-18} y={y(r)-17} width="220" height="34" rx="17" fill={r===2?ground:blue} opacity=".17"/>)}
      {Array.from("abcde",(letter,c) => (
        <g key={letter}>
          <text x={x(c)} y="124">{letter}</text>
          {Array.from({length:9},(_,i) => (
            <g key={i}>
              {c===0 && <text x="550" y={y(i+1)-11}>{i+1}</text>}
              <circle cx={x(c)} cy={y(i+1)} r="9" stroke="white" strokeWidth="3"/>
            </g>
          ))}
        </g>
      ))}
      {[2,4].map(r => <circle key={r} cx={x(4)} cy={y(r)} r="12" stroke="#ec7019" strokeWidth="5"/>)}
      {step>=1 && <g className={step===1?"wiring-drop":""}>
        <path d={`M770 ${y(2)} H930 V${y(4)} H770`} stroke="#596979" strokeWidth="7" fill="none"/>
        <circle cx="930" cy="239" r="66" fill="#101b24"/>
        <circle cx="930" cy="231" r="64" fill="#304558"/>
        <circle cx="930" cy="231" r="15" fill="#101b24"/>
        <text x="941" y="334" fontSize="15">足の向きは</text>
        <text x="941" y="356" fontSize="15">どちらでもOK</text>
      </g>}
      {step>=2 && <g className={step===2?"wiring-drop":""}>
        <path d={`M678 ${y(4)} V${y(8)}`} stroke="#596979" strokeWidth="7"/>
        <rect x="661" y="337" width="34" height="80" rx="8" fill="#eed3a2" stroke="#927554"/>
        {["#80502a","#17212b","#c34d47","#b69845"].map((color,i) =>
          <rect key={color} x="661" y={346+i*18} width="34" height="7" fill={color}/>)}
        <rect x="707" y="354" width="90" height="40" rx="8" fill="white"/>
        <text x="752" y="381">1kΩ</text>
      </g>}
      <text x="435" y="144">黒  GND</text>
      <text x="435" y="283" fill={blue}>青  D6</text>
      {step>=3 && <Wire {...connections[0]} bend={460} x={x(0)} y={y(2)} animate={step===3}/>}
      {step>=4 && <Wire {...connections[1]} bend={460} x={x(0)} y={y(8)} animate={step===4}/>}
    </svg>
  );
}
