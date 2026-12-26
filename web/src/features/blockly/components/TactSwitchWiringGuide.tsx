import { WiringGuideLayout } from "./WiringGuideLayout";

const LEFT_PINS = ["TX / 15", "RX / 16", "GND", "GND", "SDA / 3", "SCL / 4", "PC0 / 2", "PC3 / D5", "PD1 / 11", "PC5 / 7", "PC6 / 8", "PC7 / 9"];
const steps = [
'オレンジの4つの穴を探そう。中央の溝の左右に2つずつあるよ。',
'中央の溝をまたいで、4本の足をオレンジの穴に挿そう。',
'黒い線を左上から3番目のGNDと、右上の足のすぐ右の穴につなごう。',
'青い線を左上から8番目のD5と、右下の足のすぐ右の穴につなごう。',
'できあがり！ 黒は上のGND、青はD5。足と線がそれぞれ横に並んでいるかな？'];
const x = (column: number) => 76 + 36 * column + (column >= 5 ? 72 : 0);
const y = (row: number) => 175 + 36 * row;
const pinY = (index: number) => 127 + 35 * index;
const ink = "#182b3c";
const wires = [
  { row: 2, pin: 2, color: ink, label: "黒   3番目  GND" },
  { row: 4, pin: 7, color: "#0076ba", label: "青   8番目  D5" },
];

export function TactSwitchWiringGuide() {
  return (
    <WiringGuideLayout title="タクトスイッチをつなごう" steps={steps} diagram={WiringDiagram}
      note="黒い線をGNDへ、青い線をD5へ。穴の番号は図の例です。実物では足の間隔に合わせ、足と線は同じ横一列の別々の穴に挿します。"
      details={{
        purpose: "押すとカチッと鳴って、指をはなすと元にもどるボタンだよ。ボードは、このボタンが今、押されているかどうかを読み取れるんだ。",
        parts: "プラスチックのボタンの下に、うすい金属の板があるよ。おわんをふせたような形で、その下には、電気の通り道になる金属があるんだ。",
        mechanism: "押すと、金属の板がペコッとへこんで、下の金属にふれるよ。これで電気の通り道がつながるんだ。指をはなすと、板がばねのようにもどって、通り道が切れるよ。",
      }}
    />
  );
}

export function WiringDiagram({ step }: { step: number }) {
  return (
    <svg viewBox="0 0 1060 565" className="w-full min-w-[50rem] font-bold" fill={ink} textAnchor="middle" fontSize="17" role="img"
      aria-label="中央の溝をまたいでスイッチを置き、右上の足の隣から左上3番目のGNDへ、右下の足の隣から8番目のD5へ配線する">
      <defs><linearGradient id="tact-metal"><stop stopColor="#a4afbb"/><stop offset=".45" stopColor="#fff"/><stop offset="1" stopColor="#bac3ca"/></linearGradient>
<radialGradient id="tact-cap" cx=".35" cy=".2"><stop stopColor="#647584"/><stop offset="1" stopColor="#172431"/></radialGradient></defs>
      <text x="274" y="31" fontSize="22">ブレッドボード</text>
      <text x="874" y="31" fontSize="21">UIAPduino · USB-Cを上に</text>
      <rect x="12" y="68" width="520" height="476" rx="20" fill="#c4cbd0"/>
      <rect x="12" y="60" width="520" height="476" rx="20" fill="#edf1f3"/>
      <rect x="250" y="108" width="48" height="385" rx="9" fill="#ccd5db"/>
      <text x="274" y="91">中央の溝 ↓</text>
      {wires.map(({row, color}) => <rect key={row} x={x(5)-16} y={y(row)-15} width="176" height="30" rx="15" fill={color} opacity=".17"/>)}
      {Array.from("abcdefghij", (letter, c) => (
        <g key={letter}>
          <text x={x(c)} y="140">{letter}</text>
          {Array.from({length: 9}, (_, r) => (
            <g key={r}>
              {c === 0 && <text x="36" y={y(r)+6}>{r+1}</text>}
              <circle cx={x(c)} cy={y(r)} r="8" fill="#394c5c" stroke="white" strokeWidth="3"/>
            </g>
          ))}
        </g>
      ))}
      {wires.map(({row}) => [4,5].map(c =>
        <circle key={row+"-"+c} cx={x(c)} cy={y(row)} r="11" stroke="#ec7019" strokeWidth="5"/>
      ))}
      {step > 0 && <g className={step === 1 ? "wiring-drop" : ""}>
        {wires.map(({row}) => [4,5].map(c => (
          <g key={row+"-"+c} fill="url(#tact-metal)">
            <rect x={x(c)-(c===4?4:24)} y={y(row)-5} width="28" height="10" rx="3"/>
            <circle cx={x(c)} cy={y(row)} r="7"/>
          </g>
        )))}
        <rect x="232" y="236" width="84" height="100" rx="10"/>
        <rect x="234" y="231" width="80" height="96" rx="9" fill="url(#tact-metal)"/>
        <circle cx="274" cy="286" r="32"/>
        <circle cx="274" cy="279" r="30" fill="url(#tact-cap)"/>
        <text x="274" y="285" fill="white">押す</text>
      </g>}
      <text x="274" y="520">{step ? "右の足の隣に線を挿す" : "オレンジの丸が足の位置"}</text>
      <rect x="712" y="65" width="332" height="486" rx="20"/>
      <rect x="712" y="57" width="332" height="486" rx="20" fill="#193346"/>
      <rect x="828" y="49" width="110" height="46" rx="10" fill="url(#tact-metal)"/>
      <text x="883" y="79">USB-C</text>
      <text x="777" y="92" fill="white" fontSize="15">左上から ↓</text>
      {LEFT_PINS.map((name,i) => {
        const color = wires.find(w => w.pin === i)?.color;
        const b = pinY(i);
        return <g key={i} fill={color ?? "#c4d3dd"}>
          <circle cx="737" cy={b} r="10" stroke={color ? "white" : "#acbcca"} strokeWidth="3" fill={color ?? "#607588"}/>
          {color && <rect x="757" y={b-15} width="264" height="30" rx="7" fill="white"/>}
          <text x="792" y={b+6}>{i+1}番</text>
          <text x="920" y={b+6}>{name}</text>
        </g>;
      })}
      {wires.map(({row,pin,color,label},i) => {
        const b = pinY(pin), h = y(row), a = x(6);
        const ly = b + (i ? 34 : -34);
        return <g key={pin} fill={color}>
          <rect x="540" y={ly-18} width="163" height="36" rx="10"/>
          <text x="621" y={ly+6} fill="white">{label}</text>
          {step > 0 && <circle cx={a} cy={h} r="12" fill="white" stroke={color} strokeWidth="4"/>}
          {step >= i+2 && <path className={step === i+2 ? "wiring-draw" : ""} pathLength="1"
            d={`M737 ${b} H650 V${h} H${a}`} fill="none" stroke={color} strokeWidth="9" strokeLinejoin="round" strokeLinecap="round"/>}
        </g>;
      })}
    </svg>
  );
}
