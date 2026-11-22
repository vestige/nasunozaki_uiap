import { afterEach, describe, expect, it, vi } from "vitest";
import * as Blockly from "blockly/core";
import { registerUiapBlocks } from "../../web/src/features/blockly/utils/blocks";
import {
  CREATE_UIAP_VARIABLE,
  MAX_UIAP_VARIABLES,
  createUiapNumberVariable,
  createUiapVariableFlyout,
} from "../../web/src/features/blockly/utils/variableToolbox";
import { migrateWorkspace } from "../../web/src/features/blockly/utils/migrateWorkspace";

describe("variable toolbox", () => {
  afterEach(() => Blockly.dialog.setConfirm());

  it("変数がない作品では作成ボタンだけを表示する", () => {
    const workspace = new Blockly.Workspace();
    expect(createUiapVariableFlyout(workspace as Blockly.WorkspaceSvg)).toEqual([
      {
        kind: "button",
        text: "数値の変数を作る（0/10）",
        callbackkey: CREATE_UIAP_VARIABLE,
      },
    ]);
  });

  it("10個まで別の名前の変数を作れる", () => {
    const workspace = new Blockly.Workspace() as Blockly.WorkspaceSvg;
    workspace.refreshToolboxSelection = vi.fn();

    for (let index = 1; index <= MAX_UIAP_VARIABLES; index += 1) {
      expect(createUiapNumberVariable(workspace, `めも${index}`)).toBeNull();
    }

    expect(workspace.getVariableMap().getAllVariables()).toHaveLength(10);
    expect(workspace.refreshToolboxSelection).toHaveBeenCalledTimes(10);
    expect(createUiapVariableFlyout(workspace)[0]).toMatchObject({
      text: "数値の変数を作る（10/10）",
    });
    expect(createUiapNumberVariable(workspace, "めも11")).toBe("変数は10個まで作れます。");
  });

  it("空の名前と同じ名前の変数は作らない", () => {
    const workspace = new Blockly.Workspace() as Blockly.WorkspaceSvg;
    workspace.refreshToolboxSelection = vi.fn();

    expect(createUiapNumberVariable(workspace, "  ")).toBe("名前を入力してください。");
    expect(createUiapNumberVariable(workspace, "かいすう")).toBeNull();
    expect(createUiapNumberVariable(workspace, " かいすう ")).toBe("同じ名前の変数があります。");
    expect(workspace.getVariableMap().getAllVariables()).toHaveLength(1);
  });

  it("作成済み変数と直接編集できる数字を表示する", () => {
    const workspace = new Blockly.Workspace();
    const second = workspace.getVariableMap().createVariable("ひかる", "Number");
    const first = workspace.getVariableMap().createVariable("かいすう", "Number");
    const flyout = createUiapVariableFlyout(workspace as Blockly.WorkspaceSvg);
    const blocks = flyout.filter((item): item is Blockly.utils.toolbox.BlockInfo => item.kind === "block");

    expect(blocks[0]).toMatchObject({
      type: "uiap_variable_set",
      fields: { VAR: { id: first.getId() } },
      inputs: {
        VALUE: { shadow: { type: "uiap_number", fields: { VALUE: 0 } } },
      },
    });
    expect(blocks.filter(({ type }) => type === "uiap_variable_get")).toMatchObject([
      { fields: { VAR: { id: first.getId() } } },
      { fields: { VAR: { id: second.getId() } } },
    ]);
    expect(blocks.at(-1)).toMatchObject({ type: "uiap_arithmetic" });
  });

  it("変数ブロックの右クリックに削除操作を追加する", () => {
    registerUiapBlocks();
    const workspace = new Blockly.Workspace();
    const variable = workspace.getVariableMap().createVariable("かいすう", "Number");
    const block = workspace.newBlock("uiap_variable_get") as Blockly.BlockSvg;
    block.getField("VAR")?.setValue(variable.getId());
    expect(block.outputConnection?.getCheck()).toEqual(["Number"]);
    const options: Blockly.ContextMenuRegistry.LegacyContextMenuOption[] = [];

    block.customContextMenu?.(options);

    expect(options[0]).toMatchObject({
      text: "変数「かいすう」を削除",
      enabled: true,
    });
    options[0].callback(undefined as never);
    expect(workspace.getVariableMap().getVariableById(variable.getId())).toBeNull();
    expect(block.isDeadOrDying()).toBe(true);
  });

  it("変数カテゴリのフライアウト上でも、なかみブロックに削除操作を表示する", () => {
    registerUiapBlocks();
    const targetWorkspace = new Blockly.Workspace();
    const variable = targetWorkspace.getVariableMap().createVariable("かいすう", "Number");
    const flyoutWorkspace = new Blockly.Workspace();
    flyoutWorkspace.getVariableMap().createVariable("かいすう", "Number", variable.getId());
    Object.assign(flyoutWorkspace, { targetWorkspace });
    const block = flyoutWorkspace.newBlock("uiap_variable_get") as Blockly.BlockSvg;
    block.getField("VAR")?.setValue(variable.getId());
    Object.defineProperty(block, "isInFlyout", { value: true });
    const options: Blockly.ContextMenuRegistry.LegacyContextMenuOption[] = [];

    block.customContextMenu?.(options);

    expect(options[0]).toMatchObject({
      text: "変数「かいすう」を削除",
      enabled: true,
    });
    options[0].callback(undefined as never);
    expect(targetWorkspace.getVariableMap().getVariableById(variable.getId())).toBeNull();
  });

  it("おぼえるブロックには変数の削除操作を表示しない", () => {
    registerUiapBlocks();
    const workspace = new Blockly.Workspace();
    const variable = workspace.getVariableMap().createVariable("かいすう", "Number");
    const block = workspace.newBlock("uiap_variable_set") as Blockly.BlockSvg;
    block.getField("VAR")?.setValue(variable.getId());
    const options: Blockly.ContextMenuRegistry.LegacyContextMenuOption[] = [];

    block.customContextMenu?.(options);

    expect(options).toEqual([]);
    expect(workspace.getVariableMap().getVariableById(variable.getId())).toBe(variable);
  });

  it("おぼえるブロック内のなかみブロックから、外側を残して変数を削除する", () => {
    registerUiapBlocks();
    const workspace = new Blockly.Workspace();
    const destination = workspace.getVariableMap().createVariable("おぼえる先", "Number");
    const source = workspace.getVariableMap().createVariable("削除する変数", "Number");
    const setBlock = workspace.newBlock("uiap_variable_set") as Blockly.BlockSvg;
    const getBlock = workspace.newBlock("uiap_variable_get") as Blockly.BlockSvg;
    setBlock.getField("VAR")?.setValue(destination.getId());
    getBlock.getField("VAR")?.setValue(source.getId());
    setBlock.getInput("VALUE")?.connection?.connect(getBlock.outputConnection!);
    const options: Blockly.ContextMenuRegistry.LegacyContextMenuOption[] = [];

    getBlock.customContextMenu?.(options);
    options[0].callback(undefined as never);

    expect(workspace.getVariableMap().getVariableById(source.getId())).toBeNull();
    expect(workspace.getVariableMap().getVariableById(destination.getId())).toBe(destination);
    expect(getBlock.isDeadOrDying()).toBe(true);
    expect(setBlock.isDeadOrDying()).toBe(false);
  });

  it("なかみブロックから複数箇所で使う変数を確認後に削除する", () => {
    registerUiapBlocks();
    const workspace = new Blockly.Workspace();
    const variable = workspace.getVariableMap().createVariable("かいすう", "Number");
    const triggeringBlock = workspace.newBlock("uiap_variable_get") as Blockly.BlockSvg;
    const otherBlock = workspace.newBlock("uiap_variable_get") as Blockly.BlockSvg;
    triggeringBlock.getField("VAR")?.setValue(variable.getId());
    otherBlock.getField("VAR")?.setValue(variable.getId());
    const confirm = vi.fn((_message: string, callback: (result: boolean) => void) => callback(true));
    Blockly.dialog.setConfirm(confirm);
    const options: Blockly.ContextMenuRegistry.LegacyContextMenuOption[] = [];

    triggeringBlock.customContextMenu?.(options);
    options[0].callback(undefined as never);

    expect(confirm).toHaveBeenCalledOnce();
    expect(workspace.getVariableMap().getVariableById(variable.getId())).toBeNull();
    expect(triggeringBlock.isDeadOrDying()).toBe(true);
    expect(otherBlock.isDeadOrDying()).toBe(true);
  });

  it("複数箇所で使う変数の削除をキャンセルできる", () => {
    registerUiapBlocks();
    const workspace = new Blockly.Workspace();
    const variable = workspace.getVariableMap().createVariable("かいすう", "Number");
    const triggeringBlock = workspace.newBlock("uiap_variable_get") as Blockly.BlockSvg;
    const otherBlock = workspace.newBlock("uiap_variable_get") as Blockly.BlockSvg;
    triggeringBlock.getField("VAR")?.setValue(variable.getId());
    otherBlock.getField("VAR")?.setValue(variable.getId());
    Blockly.dialog.setConfirm((_message, callback) => callback(false));
    const options: Blockly.ContextMenuRegistry.LegacyContextMenuOption[] = [];

    triggeringBlock.customContextMenu?.(options);
    options[0].callback(undefined as never);

    expect(workspace.getVariableMap().getVariableById(variable.getId())).toBe(variable);
    expect(triggeringBlock.isDeadOrDying()).toBe(false);
    expect(otherBlock.isDeadOrDying()).toBe(false);
  });

  it("既存作品の固定繰り返し回数を長丸の数字へ移行する", () => {
    expect(migrateWorkspace({ blocks: { blocks: [{
      type: "uiap_repeat", fields: { TIMES: 4 },
    }] } }, 8)).toMatchObject({ blocks: { blocks: [{
      type: "uiap_repeat",
      inputs: { TIMES: { shadow: { type: "uiap_number", fields: { VALUE: 4 } } } },
    }] } });
  });

});
