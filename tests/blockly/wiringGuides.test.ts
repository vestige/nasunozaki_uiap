import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { TactSwitchWiringGuide, WiringDiagram } from "../../web/src/features/blockly/components/TactSwitchWiringGuide";
import { NeoPixelDiagram, NeoPixelWiringGuide } from "../../web/src/features/blockly/components/NeoPixelWiringGuide";
import { PiezoWiringDiagram } from "../../web/src/features/blockly/components/PiezoWiringDiagram";
import { PiezoSetupGuide } from "../../web/src/features/blockly/components/PiezoSetupGuide";

describe("wiring guides", () => {
  it("explains each part and how it works inside the expandable section", () => {
    for (const [Guide, keyword] of [
      [TactSwitchWiringGuide, "金属の板"],
      [NeoPixelWiringGuide, "赤・緑・青"],
      [PiezoSetupGuide, "セラミック"],
    ] as const) {
      const details = renderToStaticMarkup(createElement(Guide)).split("<details")[1];
      for (const text of ["どんなもの？", "何でできているの？", "どうして動くの？", keyword]) {
        expect(details).toContain(text);
      }
    }
  });
  it("connects DIN, ground and power in order", () => {
    const frame = (step: number) => renderToStaticMarkup(createElement(NeoPixelDiagram, { step }));
    ["M325 477 H596 V229 H714", "M325 162 H536 V175 H714", "M325 127 H476 V121 H714"].forEach((path,i) => {
      expect(frame(i)).not.toContain(path);
      expect(frame(i+1)).toContain(path);
      expect(frame(4)).toContain(path);
    });
  });
  it("places the resistor before connecting the speaker rows", () => {
    const frame = (step: number) => renderToStaticMarkup(createElement(PiezoWiringDiagram, { step }));
    expect(frame(1)).not.toContain("M678 285 V469");
    expect(frame(2)).toContain("M678 285 V469");
    expect(frame(3)).toContain("M325 162 H460 V193 H586");
    expect(frame(3)).not.toContain("M325 302 H460 V469 H586");
    expect(frame(4)).toContain("M325 302 H460 V469 H586");
  });
  it("places four legs before wiring the adjacent holes to pins 3 and 8", () => {
    const frames = [0, 1, 2, 3, 4].map(step => renderToStaticMarkup(createElement(WiringDiagram, { step })));
    expect(frames[0]).not.toContain("押す");
    for (const x of [220, 328]) {
      for (const y of [247, 319]) {
        expect(frames[1]).toContain(`cx="${x}" cy="${y}" r="7"`);
      }
    }
    expect(frames.map(html => html.match(/<path /g)?.length ?? 0)).toEqual([0, 0, 1, 2, 2]);
    expect(frames[2]).toContain("M737 197 H650 V247 H364");
    expect(frames[3]).toContain("M737 372 H650 V319 H364");
  });
  it("shows the non-polar piezo on separate breadboard rows with D6 and a series resistor", () => {
    const html = renderToStaticMarkup(createElement(PiezoSetupGuide));
    expect(html).toContain("ブレッドボード");
    expect(html).toContain("PC4 / D6");
    expect(html).toContain("1kΩ");
    expect(html).toContain("つながっていない別々の横一列");
    expect(html).toContain("足の向きはどちらでもOK");
    expect(html).not.toContain("プラス側");
    expect(html).not.toContain("＋");
    expect(html.match(/配線する前に、USBを抜いてください。/g)).toHaveLength(1);
  });
  it("keeps the tact switch instructions and pin labels together", () => {
    const html = renderToStaticMarkup(createElement(TactSwitchWiringGuide));
    expect(html).toContain("中央の溝");
    expect(html).toContain("PC3 / D5");
    expect(html).toContain("黒い線をGNDへ");
    expect(html).toContain("青い線をD5へ");
    expect(html.match(/配線する前に、USBを抜いてください。/g)).toHaveLength(1);
  });

  it("shows the NeoPixel input terminals and a single safety warning", () => {
    const html = renderToStaticMarkup(createElement(NeoPixelWiringGuide));
    expect(html).toContain("入力側（1番側）");
    expect(html).toContain("PC6 / D8");
    expect(html).toContain("DIN");
    expect(html).toContain("1→8");
    expect(html.match(/配線する前に、USBを抜いてください。/g)).toHaveLength(1);
  });
});
