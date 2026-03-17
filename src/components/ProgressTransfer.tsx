import { useRef, useState, type ChangeEvent } from "react";

interface ProgressTransferProps {
  onExport: () => string;
  onImport: (raw: string) => void;
}

export const ProgressTransfer = ({ onExport, onImport }: ProgressTransferProps) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [message, setMessage] = useState("支持导出 / 导入 JSON 进度快照。");

  const handleExport = () => {
    const blob = new Blob([onExport()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "llm-quest-progress.json";
    anchor.click();
    URL.revokeObjectURL(url);
    setMessage("已导出进度 JSON。");
  };

  const handleImport = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    try {
      const raw = await file.text();
      onImport(raw);
      setMessage(`已导入 ${file.name}。`);
    } catch {
      setMessage("导入失败，请检查 JSON 格式。");
    }
    event.target.value = "";
  };

  return (
    <section className="panel">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Progress I/O</p>
          <h2>进度迁移</h2>
        </div>
        <span className="pill">JSON</span>
      </div>
      <p className="muted">{message}</p>
      <div className="cta-row cta-row-inline">
        <button type="button" onClick={handleExport}>
          导出进度
        </button>
        <button type="button" className="secondary" onClick={() => inputRef.current?.click()}>
          导入进度
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="application/json"
          hidden
          onChange={handleImport}
        />
      </div>
    </section>
  );
};
