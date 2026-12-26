import { useCallback, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import * as Blockly from "blockly/core";
import { compileWorkspace } from "../utils/program";
import { hasToneInstructions } from "../utils/execution";
import { queryKeys } from "../../../query";
import { useBlocklyExecution } from "../hooks/useBlocklyExecution";
import { useBlocklyProject } from "../hooks/useBlocklyProject";
import { useBlocklyWorkspace, setWorkspaceToolboxVisible } from "../hooks/useBlocklyWorkspace";
import { BlocklyToolbar } from "./BlocklyToolbar";
import { LedSimulator } from "./LedSimulator";
import { clearedNeoPixelPreview } from "../utils/neoPixelPreview";
import { TactSwitchWiringGuide } from "./TactSwitchWiringGuide";
import { NeoPixelWiringGuide } from "./NeoPixelWiringGuide";
import { PiezoSetupGuide } from "./PiezoSetupGuide";
import { ProjectFileActions } from "./ProjectFileActions";
import { ExecutionTargetSelector } from "./ExecutionTargetSelector";
import { StandaloneProgramInstall } from "./StandaloneProgramInstall";
import { LearningSamplePicker } from "./LearningSamplePicker";
import { VariableCreatePopover, type VariableCreateAnchor } from "./VariableCreatePopover";
import { createUiapNumberVariable } from "../utils/variableToolbox";
import { useRuntimeDeviceDiagnostics } from "../../runtime/hooks/useRuntimeDeviceDiagnostics";

export function BlocklyStudio() {
  const client = useQueryClient();
  const workspaceRef = useRef<Blockly.WorkspaceSvg | null>(null);
  const toolboxVisibleRef = useRef(true);
  const [activeEditorTab, setActiveEditorTab] = useState<"blocks" | "tactSwitch" | "neoPixel" | "piezo">("blocks");
  const [stepDisplay, setStepDisplay] = useState(false);
  const [toolboxVisible, setToolboxVisible] = useState(true);
  const [samplePickerOpen, setSamplePickerOpen] = useState(false);
  const [variableCreateAnchor, setVariableCreateAnchor] = useState<VariableCreateAnchor | null>(null);
  const runtimeDiagnostics = useRuntimeDeviceDiagnostics();
  const { run, stop, led, button, neoPixels, executionTarget, runtimeDevice, soundEnabled, setSoundEnabled } = useBlocklyExecution(workspaceRef, stepDisplay);
  const { program, editingError, tactSwitchExtension, neoPixelExtension, piezoExtension, initialize, onChange,
    exportProject, importProject, loadSample, resetWorkspace, saveMessage, setExtension } = useBlocklyProject(workspaceRef, toolboxVisibleRef, stop);
  const openVariableCreator = useCallback((anchor: VariableCreateAnchor) => {
    setVariableCreateAnchor(anchor);
  }, []);
  const mountWorkspace = useBlocklyWorkspace(workspaceRef, initialize, onChange, stop, openVariableCreator);
  return (
    <section
      className="mx-auto w-full max-w-[90rem] overflow-x-clip px-5 py-12 sm:px-8"
      aria-labelledby="blockly-title"
    >
      <div className="mb-5 flex min-w-0 flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <h2 id="blockly-title" className="mt-1 text-3xl font-black">
            ブロックでLEDを動かそう
          </h2>
          <p className="mt-3 text-lg leading-8 text-base-content/65">
            左の一覧からブロックをえらんで、組み合わせてみよう。
          </p>
          <ol className="mt-5 flex flex-wrap gap-3 text-base font-bold" aria-label="ブロックの使い方">
            <li className="rounded-full border border-base-content/20 bg-base-100 px-4 py-2">1 ブロックをおく</li>
            <li className="rounded-full border border-base-content/20 bg-base-100 px-4 py-2">2 ▶でためす</li>
            <li className="rounded-full border border-base-content/20 bg-base-100 px-4 py-2">3 ■でとめる</li>
          </ol>
        </div>
        <div className="min-w-0 flex flex-col gap-3 lg:items-end">
          <div className="flex min-w-0 flex-wrap items-start justify-end gap-2">
            <ProjectFileActions
              disabled={
                run.isPending ||
                importProject.isPending ||
                exportProject.isPending
              }
              message={importProject.error?.message ?? exportProject.error?.message ?? importProject.data ?? exportProject.data ?? null}
              onExport={() => {
                importProject.reset();
                exportProject.mutate();
              }}
              onImport={(file) => {
                exportProject.reset();
                importProject.mutate(file);
              }}
            />
            <StandaloneProgramInstall
              program={program.data}
              getCurrentProgram={() => {
                const workspace = workspaceRef.current;
                if (!workspace) throw new Error("Blocklyを準備中です。");
                return compileWorkspace(workspace);
              }}
              device={runtimeDevice.data}
              disabled={Boolean(editingError) || run.isPending || importProject.isPending || exportProject.isPending}
            />
            <button
              type="button"
              className="btn btn-primary min-h-12 px-4 text-base font-black"
              disabled={runtimeDiagnostics.connect.isPending || Boolean(runtimeDevice.data?.opened)}
              onClick={() => runtimeDiagnostics.connect.mutate()}
            >
              {runtimeDiagnostics.connect.isPending && <span className="loading loading-spinner loading-sm" />}
              {runtimeDevice.data?.opened ? "ボードにつながっています" : runtimeDiagnostics.connect.isPending ? "接続中…" : "ボードに接続"}
            </button>
          </div>
        </div>
      </div>
      <div className="mb-5 flex min-w-0 flex-wrap items-center justify-start gap-3 rounded-box border border-base-300 bg-base-100 px-4 py-3 shadow-sm" aria-label="プログラムをためす操作">
        <span className="text-sm font-black">ためす場所</span>
        <div className="min-w-0">
          <ExecutionTargetSelector
            target={executionTarget.data}
            runtimeConnected={Boolean(runtimeDevice.data?.opened)}
            disabled={run.isPending}
            message={run.error?.message}
            onChange={(target) => {
              run.reset();
              client.setQueryData(queryKeys.blocklyExecutionTarget, target);
            }}
          />
        </div>
        <span className="hidden h-8 w-px bg-base-300 sm:block" aria-hidden="true" />
        <BlocklyToolbar
          isRunning={run.isPending}
          stepDisplay={stepDisplay}
          canRun={
            !editingError &&
            program.data.length > 0 &&
            (executionTarget.data === "simulator" ||
              Boolean(runtimeDevice.data?.opened))
          }
          runLabel="ためす"
          onStepDisplayChange={(enabled) => {
            setStepDisplay(enabled);
            if (!enabled) {
              client.setQueryData(queryKeys.simulatorBlock, null);
              workspaceRef.current?.highlightBlock(null);
            }
          }}
          onRun={() => run.mutate()}
          onStop={stop}
        />
        {(piezoExtension.data || hasToneInstructions(program.data)) && <label className="flex h-11 items-center gap-2 text-sm font-bold">
          <input type="checkbox" className="checkbox checkbox-sm" checked={soundEnabled} disabled={run.isPending} onChange={(event) => setSoundEnabled(event.target.checked)} />画面の音
        </label>}
        <p className="ml-auto self-end text-right text-xs font-bold text-base-content/60" role="status">
          {saveMessage}
        </p>
      </div>
      {editingError && <p role="status" className="mb-5 text-sm font-bold text-error">{editingError} 組み立て途中でも、作品は保存できます。</p>}
      <div className="grid min-w-0 gap-5 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="lg:col-span-2">
          <div className="tabs tabs-lift after:hidden text-base" role="tablist" aria-label="Blocklyと配線ガイドの表示切り替え">
            <button type="button" role="tab" aria-selected={activeEditorTab === "blocks"} className={`tab min-h-14 px-5 text-base ${activeEditorTab === "blocks" ? "tab-active" : ""}`} onClick={() => setActiveEditorTab("blocks")}>プログラミング</button>
            {tactSwitchExtension.data ? (
              <div role="tab" aria-selected={activeEditorTab === "tactSwitch"} className={`tab min-h-14 gap-2 px-5 text-base ${activeEditorTab === "tactSwitch" ? "tab-active" : ""}`}>
                <button type="button" className="h-full text-base" onClick={() => setActiveEditorTab("tactSwitch")}>タクトスイッチ</button>
                <button type="button" className="btn btn-circle btn-ghost btn-sm" aria-label="タクトスイッチを外す" onClick={() => { if (!window.confirm("タクトスイッチ拡張を外します。すでに置いたブロックは消えません。続けますか？")) return; setExtension("tactSwitch", false); client.setQueryData(queryKeys.simulatorButton, false);   setActiveEditorTab("blocks"); }}>×</button>
              </div>
            ) : <button type="button" className="tab min-h-14 px-5 text-base" onClick={() => { setExtension("tactSwitch", true);   setActiveEditorTab("tactSwitch"); }}>＋ タクトスイッチを追加</button>}
            {neoPixelExtension.data ? (
              <div role="tab" aria-selected={activeEditorTab === "neoPixel"} className={`tab min-h-14 gap-2 px-5 text-base ${activeEditorTab === "neoPixel" ? "tab-active" : ""}`}>
                <button type="button" className="h-full text-base" onClick={() => setActiveEditorTab("neoPixel")}>NeoPixel</button>
                <button type="button" className="btn btn-circle btn-ghost btn-sm" aria-label="NeoPixelを外す" onClick={() => { if (!window.confirm("NeoPixel拡張を外します。すでに置いたブロックは消えません。続けますか？")) return; setExtension("neoPixel", false); client.setQueryData(queryKeys.simulatorNeoPixels, clearedNeoPixelPreview());   setActiveEditorTab("blocks"); }}>×</button>
              </div>
            ) : <button type="button" className="tab min-h-14 px-5 text-base" onClick={() => { setExtension("neoPixel", true);   setActiveEditorTab("neoPixel"); }}>＋ NeoPixelを追加</button>}
            {piezoExtension.data ? (
              <div role="tab" aria-selected={activeEditorTab === "piezo"} className={`tab min-h-14 gap-2 px-5 text-base ${activeEditorTab === "piezo" ? "tab-active" : ""}`}>
                <button type="button" className="h-full text-base" onClick={() => setActiveEditorTab("piezo")}>圧電スピーカー</button>
                <button type="button" className="btn btn-circle btn-ghost btn-sm" aria-label="圧電スピーカーを外す" onClick={() => {
                  if (!window.confirm("圧電スピーカーのタブを外します。すでに置いたブロックは消えません。続けますか？")) return;
                  setExtension("piezo", false);
                  setActiveEditorTab("blocks");
                }}>×</button>
              </div>
            ) : <button type="button" className="tab min-h-14 px-5 text-base" onClick={() => { setExtension("piezo", true); setActiveEditorTab("piezo"); }}>＋ 圧電スピーカーを追加</button>}
          </div>
          {piezoExtension.data && activeEditorTab === "piezo" && <div className="rounded-b-box rounded-tr-box border-x-2 border-b-2 border-base-300 bg-base-100 p-4 lg:min-h-[48rem]" role="tabpanel"><PiezoSetupGuide /></div>}
          {tactSwitchExtension.data && activeEditorTab === "tactSwitch" && <div className="rounded-b-box rounded-tr-box border-x-2 border-b-2 border-base-300 bg-base-100 p-4 lg:min-h-[48rem]" role="tabpanel"><TactSwitchWiringGuide /></div>}
          {neoPixelExtension.data && activeEditorTab === "neoPixel" && <div className="rounded-b-box rounded-tr-box border-x-2 border-b-2 border-base-300 bg-base-100 p-4 lg:min-h-[48rem]" role="tabpanel"><NeoPixelWiringGuide /></div>}
          <div className={`rounded-b-box rounded-tr-box border-x-2 border-b-2 border-base-300 bg-base-100 p-4 lg:min-h-[48rem] ${activeEditorTab !== "blocks" ? "hidden" : ""}`}>
            <div className="mb-3 flex flex-wrap justify-start gap-2">
              <button type="button" className="btn btn-primary min-h-12 px-4 text-base" disabled={run.isPending} onClick={() => setSamplePickerOpen(true)}>サンプルからはじめる</button>
              <button type="button" className="btn btn-ghost min-h-12 px-4 text-base" disabled={run.isPending} onClick={resetWorkspace}>まっさらから作る</button>
              <button type="button" className="btn btn-outline min-h-12 px-4 text-base" aria-pressed={!toolboxVisible} onClick={() => { const visible = !toolboxVisibleRef.current; toolboxVisibleRef.current = visible; setToolboxVisible(visible); const workspace = workspaceRef.current; if (workspace) setWorkspaceToolboxVisible(workspace, visible); }}>{toolboxVisible ? "ブロック一覧をかくす 😶‍🌫️" : "ブロック一覧をみせる 👀"}</button>
            </div>
            <div className={`grid min-w-0 items-start gap-5 ${neoPixelExtension.data ? "lg:grid-cols-[minmax(0,1fr)_24rem]" : "lg:grid-cols-[minmax(0,1fr)_18rem]"}`}>
              <div ref={mountWorkspace} className={`blockly-workspace h-[40rem] w-full min-w-0 max-w-full overflow-hidden rounded-box border-2 border-neutral bg-white shadow-xl lg:h-[46rem] ${toolboxVisible ? "" : "blockly-workspace--toolbox-hidden"}`} aria-label="ブロックプログラミング編集エリア" />
              <LedSimulator ledOn={led.data} buttonPressed={button.data} extensionEnabled={tactSwitchExtension.data} neoPixelEnabled={neoPixelExtension.data} neoPixels={neoPixels.data} onButtonChange={(pressed) => client.setQueryData(queryKeys.simulatorButton, pressed)} />
            </div>
          </div>
        </div>
      </div>
      <LearningSamplePicker
        open={samplePickerOpen}
        disabled={run.isPending}
        onClose={() => setSamplePickerOpen(false)}
        onSelect={(sample) => {
          if (loadSample(sample)) setSamplePickerOpen(false);
        }}
      />
      {variableCreateAnchor && <VariableCreatePopover
        anchor={variableCreateAnchor}
        onClose={() => setVariableCreateAnchor(null)}
        onCreate={(rawName) => {
          const workspace = workspaceRef.current;
          if (!workspace) return "ブロック画面を準備中です。";
          return createUiapNumberVariable(workspace, rawName);
        }}
      />}
    </section>
  );
}
