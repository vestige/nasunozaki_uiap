import * as Blockly from "blockly/core";
import * as Ja from "blockly/msg/ja";
import { registerColorBarField } from "./colorField";

let registered = false;

function deleteVariableFromBlock(block: Blockly.BlockSvg) {
  const fieldVariable = (block.getField("VAR") as Blockly.FieldVariable | null)?.getVariable();
  if (!fieldVariable) return;
  const flyoutTarget = (block.workspace as Blockly.WorkspaceSvg).targetWorkspace;
  const workspace = block.isInFlyout && flyoutTarget ? flyoutTarget : fieldVariable.getWorkspace();
  const variable = workspace.getVariableMap().getVariableById(fieldVariable.getId());
  if (!variable) return;
  Blockly.Variables.deleteVariable(workspace, variable, block.isInFlyout ? undefined : block);
}

export function registerUiapBlocks() {
  if (registered) return;
  Blockly.setLocale(Ja as unknown as Record<string, string>);
  registerColorBarField();
  Blockly.Extensions.register("uiap_variable_context_menu", function(this: Blockly.BlockSvg) {
    const field = this.getField("VAR") as Blockly.FieldVariable | null;
    const updateType = (id: string | null) => {
      if (!id) return;
      const check = this.workspace.getVariableMap().getVariableById(id)?.getType() || null;
      this.outputConnection?.setCheck(check);
      this.getInput("VALUE")?.connection?.setCheck(check);
    };
    if (field) {
      updateType(field.getValue());
      field.setValidator((id) => {
        updateType(id);
        return id;
      });
    }
    this.customContextMenu = (options) => {
      if (this.type !== "uiap_variable_get") return;
      const variable = (this.getField("VAR") as Blockly.FieldVariable | null)?.getVariable();
      if (!variable) return;
      options.unshift({
        text: `変数「${variable.getName()}」を削除`,
        enabled: true,
        callback: () => deleteVariableFromBlock(this),
      });
    };
  });
  Blockly.common.defineBlocksWithJsonArray([
    {
      type: "uiap_on_start",
      message0: "はじめに",
      message1: "%1",
      args1: [{ type: "input_statement", name: "DO" }],
      colour: 42,
      tooltip: "プログラムを始めたときに、1回だけ実行します。",
    },
    {
      type: "uiap_main_forever",
      message0: "ずっと",
      message1: "%1",
      args1: [{ type: "input_statement", name: "DO" }],
      colour: 275,
      tooltip: "「はじめに」が終わったあと、止めるまで繰り返します。",
    },
    { type: "uiap_color", message0: "色 %1", args0: [{ type: "field_uiap_color", name: "COLOR", color: "#ff0000" }], output: "Color", colour: 330, tooltip: "この色をおぼえたり、NeoPixelへ入れたりできます。" },
    { type: "uiap_neopixel_fill_color", message0: "NeoPixelを全部 %1 で 明るさ %2 % で光らせる",
      args0: [{ type: "input_value", name: "COLOR", check: "Color" }, { type: "input_value", name: "BRIGHTNESS", check: "Number" }],
      inputsInline: true, previousStatement: null, nextStatement: null, colour: 330 },
    { type: "uiap_neopixel_set_color", message0: "NeoPixelの %1 番を %2 で 明るさ %3 % で光らせる",
      args0: [{ type: "input_value", name: "PIXEL", check: "Number" }, { type: "input_value", name: "COLOR", check: "Color" }, { type: "input_value", name: "BRIGHTNESS", check: "Number" }],
      inputsInline: true, previousStatement: null, nextStatement: null, colour: 330 },
    {
      type: "uiap_tone", message0: "%1 を %2 ミリ秒ならす %3",
      args0: [
        { type: "field_dropdown", name: "NOTE", options: [["ド", "262"], ["レ", "294"], ["ミ", "330"], ["ファ", "349"], ["ソ", "392"], ["ラ", "440"], ["シ", "494"], ["高いド", "523"]] },
        { type: "field_number", name: "MILLISECONDS", value: 500, min: 100, max: 5000, precision: 100 },
        { type: "field_dropdown", name: "MODE", options: [["おわるまでまつ", "WAIT"], ["次へすすむ", "NEXT"]] },
      ],
      inputsInline: true, previousStatement: null, nextStatement: null, colour: 20,
      tooltip: "次へすすむを選ぶと、音を鳴らしながら光も動かせます。新しい音を鳴らすと、前の音は止まります。",
    },
    { type: "uiap_stop_tone", message0: "音をとめる", previousStatement: null, nextStatement: null, colour: 20, tooltip: "鳴っている音を止めます。" },
    {
      type: "uiap_neopixel_fill_brightness",
      message0: "NeoPixelを全部 %1 で 明るさ %2 % で光らせる",
      args0: [{ type: "field_uiap_color", name: "COLOR", color: "#ff0000" },
        { type: "input_value", name: "BRIGHTNESS", check: "Number" }],
      inputsInline: true, previousStatement: null, nextStatement: null, colour: 330,
      tooltip: "明るさは0から100%。ふだんは15から20%が目安です。0%で消えます。",
    },
    {
      type: "uiap_neopixel_set_brightness",
      message0: "NeoPixelの %1 番を %2 で 明るさ %3 % で光らせる",
      args0: [{ type: "input_value", name: "PIXEL", check: "Number" },
        { type: "field_uiap_color", name: "COLOR", color: "#ff0000" },
        { type: "input_value", name: "BRIGHTNESS", check: "Number" }],
      inputsInline: true, previousStatement: null, nextStatement: null, colour: 330,
      tooltip: "番号は1から8。明るさはふだん15から20%が目安です。0%でそのLEDが消えます。",
    },
    {
      type: "uiap_arithmetic", message0: "%1 %2 %3",
      args0: [{ type: "input_value", name: "LEFT", check: "Number" },
        { type: "field_dropdown", name: "OP", options: [["＋", "ADD"], ["−", "SUB"]] },
        { type: "input_value", name: "RIGHT", check: "Number" }],
      inputsInline: true, output: "Number", colour: 230,
      tooltip: "整数を足したり引いたりします。めもの数字も使えます。",
    },
    {
      type: "uiap_neopixel_set_value",
      message0: "NeoPixelの %1 番を %2 で 明るさ %3 % で光らせる",
      args0: [{ type: "input_value", name: "PIXEL", check: "Number" },
        { type: "field_uiap_color", name: "COLOR", color: "#ff0000" },
        { type: "field_number", name: "BRIGHTNESS", value: 20, min: 1, max: 100, precision: 1 }],
      inputsInline: true, previousStatement: null, nextStatement: null, colour: 330,
      tooltip: "1から8の番号を入れます。めもの数字や計算も使えます。",
    },
    {
      type: "uiap_led",
      message0: "LEDを %1",
      args0: [
        {
          type: "field_dropdown",
          name: "STATE",
          options: [
            ["つける", "ON"],
            ["けす", "OFF"],
          ],
        },
      ],
      previousStatement: null,
      nextStatement: null,
      colour: 42,
      tooltip: "ボードのLEDをつけたり、けしたりします。",
    },
    {
      type: "uiap_wait",
      message0: "%1 ミリ秒まつ",
      args0: [
        {
          type: "field_number",
          name: "MILLISECONDS",
          value: 500,
          min: 0,
          max: 5000,
          precision: 100,
        },
      ],
      previousStatement: null,
      nextStatement: null,
      colour: 190,
      tooltip: "指定した時間だけ待ちます。",
    },
    {
      type: "uiap_repeat",
      message0: "%1 回くりかえす",
      args0: [
        {
          type: "input_value",
          name: "TIMES",
          check: "Number",
        },
      ],
      message1: "%1",
      args1: [{ type: "input_statement", name: "DO" }],
      previousStatement: null,
      nextStatement: null,
      colour: 275,
      tooltip: "1から20回まで。長丸の数字を直接書きかえたり、数値の変数を入れたりできます。",
    },
    {
      type: "uiap_forever",
      message0: "ずっと",
      message1: "%1",
      args1: [{ type: "input_statement", name: "DO" }],
      previousStatement: null,
      colour: 275,
      tooltip: "とめるボタンを押すまで、中のブロックをくり返します。",
    },
    {
      type: "uiap_if_button",
      message0: "もし タクトスイッチが押されている なら",
      message1: "%1",
      args1: [{ type: "input_statement", name: "DO" }],
      message2: "でなければ",
      message3: "%1",
      args3: [{ type: "input_statement", name: "ELSE" }],
      previousStatement: null,
      nextStatement: null,
      colour: 210,
      tooltip: "タクトスイッチの状態で、実行するブロックを選びます。",
    },
    {
      type: "uiap_if_button_pressed",
      message0: "タクトスイッチを押したとき",
      message1: "%1",
      args1: [{ type: "input_statement", name: "DO" }],
      previousStatement: null,
      nextStatement: null,
      colour: 210,
      tooltip: "押し続けても、1回だけ中のブロックを動かします。",
    },
    {
      type: "uiap_if",
      message0: "もし %1 なら",
      args0: [{ type: "input_value", name: "CONDITION", check: "Boolean" }],
      message1: "%1",
      args1: [{ type: "input_statement", name: "DO" }],
      message2: "でなければ",
      message3: "%1",
      args3: [{ type: "input_statement", name: "ELSE" }],
      previousStatement: null,
      nextStatement: null,
      colour: 210,
    },
    { type: "uiap_boolean", message0: "%1", args0: [{ type: "field_dropdown", name: "VALUE", options: [["はい", "TRUE"], ["いいえ", "FALSE"]] }], output: "Boolean", colour: 210, tooltip: "条件があっているときは『はい』、そうでないときは『いいえ』です。" },
    { type: "uiap_number", message0: "%1", args0: [{ type: "field_number", name: "VALUE", value: 0 }], output: "Number", colour: 230, tooltip: "長丸の中へ数字を直接書けます。" },
    { type: "uiap_variable_get", message0: "%1 のなかみ", args0: [{ type: "field_variable", name: "VAR", variable: "めも" }], output: null, colour: 330, tooltip: "おぼえた数字を取り出します。▼から名前の変更や削除ができます。", extensions: ["uiap_variable_context_menu"] },
    { type: "uiap_variable_set", message0: "%1 に %2 をおぼえる", args0: [{ type: "field_variable", name: "VAR", variable: "めも" }, { type: "input_value", name: "VALUE" }], inputsInline: true, previousStatement: null, nextStatement: null, colour: 330, tooltip: "数字をおぼえます。▼または右クリックで変数を管理できます。", extensions: ["uiap_variable_context_menu"] },
    { type: "uiap_not", message0: "%1 ではない", args0: [{ type: "input_value", name: "VALUE", check: "Boolean" }], output: "Boolean", colour: 210 },
    { type: "uiap_compare", message0: "%1 %2 %3", args0: [{ type: "input_value", name: "LEFT" }, { type: "field_dropdown", name: "OP", options: [["＝", "EQ"], ["≠", "NEQ"], ["＜", "LT"], ["≤", "LTE"], ["＞", "GT"], ["≥", "GTE"]] }, { type: "input_value", name: "RIGHT" }], inputsInline: true, output: "Boolean", colour: 210 },
    { type: "uiap_logic", message0: "%1 %2 %3", args0: [{ type: "input_value", name: "LEFT", check: "Boolean" }, { type: "field_dropdown", name: "OP", options: [["かつ", "AND"], ["または", "OR"]] }, { type: "input_value", name: "RIGHT", check: "Boolean" }], inputsInline: true, output: "Boolean", colour: 210 },
    {
      type: "uiap_neopixel_fill",
      message0: "NeoPixelを全部 %1 で 明るさ %2 % で光らせる",
      args0: [
        { type: "field_uiap_color", name: "COLOR", color: "#ff0000" },
        { type: "field_number", name: "BRIGHTNESS", value: 20, min: 1, max: 100, precision: 1 },
      ],
      previousStatement: null,
      nextStatement: null,
      colour: 330,
      tooltip: "8個のNeoPixelを同じ色で光らせます。",
    },
    {
      type: "uiap_neopixel_set",
      message0: "NeoPixelの %1 番を %2 で 明るさ %3 % で光らせる",
      args0: [
        { type: "field_number", name: "PIXEL", value: 1, min: 1, max: 8, precision: 1 },
        { type: "field_uiap_color", name: "COLOR", color: "#ff0000" },
        { type: "field_number", name: "BRIGHTNESS", value: 20, min: 1, max: 100, precision: 1 },
      ],
      previousStatement: null,
      nextStatement: null,
      colour: 330,
      tooltip: "選んだ番号のNeoPixelだけを光らせます。番号は1から8です。",
    },
    {
      type: "uiap_neopixel_clear",
      message0: "NeoPixelを全部消す",
      previousStatement: null,
      nextStatement: null,
      colour: 330,
      tooltip: "8個のNeoPixelを全部消します。",
    },
  ]);
  registered = true;
}

// Keep existing import paths compatible.
export { createUiapToolbox, uiapToolbox } from "./toolbox";
export { starterProgram } from "../samples/starterProgram";
