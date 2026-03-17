import { X, Mail, FileText, File, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { TimelineFile } from "../lib/parseTimeline";

interface FilePreviewProps {
  file: TimelineFile | null;
  onClose: () => void;
}

function getFileIcon(ext: string) {
  if (ext === ".eml") return <Mail className="w-4 h-4 text-cyan-400" />;
  if (ext === ".md" || ext === ".txt") return <FileText className="w-4 h-4 text-emerald-400" />;
  return <File className="w-4 h-4 text-slate-400" />;
}

function getMockContent(file: TimelineFile): string {
  const name = file.name;
  if (file.ext === ".eml") {
    return `From: system@rntg.ai
To: user@example.com
Subject: ${name.replace(/\.eml$/, "")}
Date: ${name.match(/\d{4}-\d{2}-\d{2}/)?.[0] ?? ""}

Это письмо содержит транскрипцию или запись встречи.
Вложения обрабатываются системой RNTG-AI.

[Метаданные email]
Размер: ~2.4 MB
Вложений: 1
Статус: доставлено`;
  }
  if (file.ext === ".md") {
    const title = name.replace(/\.md$/, "");
    return `# ${title}

## Краткое содержание

Автоматически сгенерированная транскрипция встречи проекта **Grow.2026**.

## Ключевые темы

- Обсуждение прогресса проекта
- Постановка задач на следующий период
- Ретроспектива предыдущего периода

## Участники

- DA (организатор)
- Команда Grow

---
*Документ сгенерирован системой RNTG-AI*`;
  }
  if (file.ext === ".txt") {
    return `Grow.2026 — Встреча
Дата: ${name.match(/\d{4}-\d{2}-\d{2}/)?.[0] ?? ""}
Время: 14:00 (MSK)

[Транскрипция]

Ведущий: Добро пожаловать на встречу Grow.2026.
Сегодня мы обсудим результаты прошедшего периода
и наметим планы на следующий этап.

...

[Конец транскрипции]`;
  }
  if (file.ext === ".pptx") {
    return `📊 Презентация PowerPoint

Файл: ${name}

Это файл презентации. Для просмотра откройте его 
в Microsoft PowerPoint или Google Slides.

Серия: GROW Season 26, Episode 03`;
  }
  if (file.isDir) {
    return `📁 Папка: ${name}\n\nСодержимое:\n${(file.children ?? []).map((c) => `  • ${c.name}`).join("\n")}`;
  }
  return `Файл: ${name}\n\nСодержимое недоступно для предпросмотра.`;
}

export default function FilePreview({ file, onClose }: FilePreviewProps) {
  return (
    <AnimatePresence>
      {file && (
        <motion.div
          key={file.path}
          initial={{ x: "100%", opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: "100%", opacity: 0 }}
          transition={{ type: "spring", damping: 28, stiffness: 300 }}
          className="fixed right-0 top-0 h-full w-96 max-w-full z-50 flex flex-col"
          style={{
            background: `linear-gradient(135deg, var(--cg-preview-bg-start) 0%, var(--cg-preview-bg-end) 100%)`,
            borderLeft: "1px solid var(--cg-preview-border)",
            boxShadow: "-8px 0 32px rgba(0,0,0,0.15)",
          }}
        >
          <div
            className="flex items-center justify-between px-5 py-4 border-b"
            style={{ borderColor: "var(--cg-border-header)" }}
          >
            <div className="flex items-center gap-2">
              {getFileIcon(file.ext)}
              <span
                className="text-xs font-mono uppercase tracking-widest"
                style={{ color: "var(--cg-text-subtitle)" }}
              >
                {file.ext || "DIR"}
              </span>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg transition-colors"
              style={{ color: "var(--cg-text-subtitle)" }}
              onMouseEnter={e => (e.currentTarget.style.background = "var(--cg-bead-empty-bg)")}
              onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div
            className="px-5 py-4 border-b"
            style={{ borderColor: "var(--cg-border-header)" }}
          >
            <div className="flex items-center gap-1 text-xs mb-2" style={{ color: "var(--cg-text-subtitle)" }}>
              {file.path.split("/").map((part, i, arr) => (
                <span key={i} className="flex items-center gap-1">
                  <span style={{ color: i === arr.length - 1 ? "var(--cg-text-title)" : undefined }}>{part}</span>
                  {i < arr.length - 1 && <ChevronRight className="w-3 h-3" />}
                </span>
              ))}
            </div>
            <h2
              className="text-sm font-medium leading-relaxed break-words"
              style={{ color: "var(--cg-text-title)" }}
            >
              {file.name}
            </h2>
          </div>

          <div className="flex-1 overflow-y-auto px-5 py-4">
            {file.isDir && file.children && file.children.length > 0 ? (
              <div className="space-y-2">
                <p
                  className="text-xs uppercase tracking-widest mb-3"
                  style={{ color: "var(--cg-text-subtitle)" }}
                >
                  Содержимое
                </p>
                {file.children.map((child) => (
                  <div
                    key={child.path}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg"
                    style={{
                      background: "var(--cg-bead-empty-bg)",
                      border: "1px solid var(--cg-bead-empty-border)",
                    }}
                  >
                    {getFileIcon(child.ext)}
                    <span
                      className="text-sm truncate"
                      style={{ color: "var(--cg-text-title)" }}
                    >
                      {child.name}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <pre
                className="text-sm leading-relaxed whitespace-pre-wrap font-mono"
                style={{ color: "var(--cg-text-subtitle)" }}
              >
                {getMockContent(file)}
              </pre>
            )}
          </div>

          {file.ext === ".eml" && (
            <div
              className="px-5 py-3 border-t"
              style={{
                borderColor: "var(--cg-border-header)",
                background: "rgba(6,182,212,0.05)",
              }}
            >
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-cyan-500" />
                <span className="text-xs text-cyan-400/70">Формат email — только метаданные</span>
              </div>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
