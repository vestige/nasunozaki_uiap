const pins = ["5V", "GND", "RESET", "3V3", "PD2 / 12", "PC4 / D6", "PA1 / 0", "PA2 / 1", "PC5 / 7", "PC7 / 9", "PC6 / D8", "PD0 / 10"];
export const ground = "#182b3c";
export const pinY = (position: number) => 92 + position * 35;
type Connection = { pin: number; color: string };

export function RightPins({ connections }: { connections: Connection[] }) {
  return <g>
    <text x="185" y="32" fontSize="22">UIAPduino · USB-Cを上に</text>
    <rect x="18" y="57" width="332" height="490" rx="20" fill="#193346"/>
    <rect x="125" y="49" width="110" height="46" rx="10" fill="#edf1f3"/>
    <text x="180" y="79">USB-C</text>
    <text x="291" y="92" fill="white" fontSize="15">右上から ↓</text>
    {pins.map((name,i) => {
      const color = connections.find(c => c.pin === i+1)?.color;
      const y = pinY(i+1);
      return <g key={name} fill={color ?? "#c4d3dd"}>
        <circle cx="325" cy={y} r="10" stroke="white" strokeWidth="3" fill={color ?? "#607588"}/>
        {color && <rect x="40" y={y-15} width="264" height="30" rx="7" fill="white"/>}
        <text x="265" y={y+6}>{i+1}番</text>
        <text x="130" y={y+6}>{name}</text>
      </g>;
    })}
  </g>;
}

type WireProps = Connection & { bend: number; x: number; y: number; animate: boolean };
export function Wire({pin,color,bend,x,y,animate}: WireProps) {
  return <path className={animate ? "wiring-draw" : ""} pathLength="1"
    d={`M325 ${pinY(pin)} H${bend} V${y} H${x}`} fill="none" stroke={color}
    strokeWidth="9" strokeLinejoin="round" strokeLinecap="round"/>;
}
