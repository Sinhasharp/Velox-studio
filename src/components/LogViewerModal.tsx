import React, { useEffect, useRef } from 'react';
import { DownloadItem } from '../types';
import { Terminal, X, Copy, Trash2, Check } from 'lucide-react';

interface LogViewerModalProps {
  item: DownloadItem | null;
  onClose: () => void;
}

export const LogViewerModal: React.FC<LogViewerModalProps> = ({ item, onClose }) => {
  const [copied, setCopied] = React.useState(false);
  const logEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [item?.logs]);

  if (!item) return null;

  const fullLogText = item.logs.join('');

  const handleCopy = () => {
    navigator.clipboard.writeText(fullLogText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm animate-fadeIn">
      <div className="relative flex h-[80vh] w-full max-w-4xl flex-col rounded-[24px] border border-[var(--color-hairline)] bg-[var(--color-paper)] p-6 shadow-2xl">
        {/* Modal Header */}
        <div className="mb-4 flex items-center justify-between border-b border-[var(--color-hairline)] pb-3">
          <div className="flex items-center gap-2">
            <Terminal className="h-4 w-4 text-emerald-400" />
            <h3 className="font-geist text-sm font-bold text-[var(--color-ink)]">
              Live YT-DLP Console Logs
            </h3>
            <span className="badge-pill badge-solid text-[10px] font-mono">
              Job: {item.id}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="btn-pill btn-ghost h-8 px-3 text-xs"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'Copied' : 'Copy Logs'}</span>
            </button>
            <button
              onClick={onClose}
              className="btn-pill btn-ghost h-8 w-8 p-0"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Logs Output Screen */}
        <div className="flex-1 overflow-y-auto rounded-[16px] bg-[#09090b] p-4 font-mono text-xs text-zinc-300 border border-[var(--color-hairline)]">
          {item.logs.length === 0 ? (
            <div className="text-zinc-600">Waiting for process output...</div>
          ) : (
            item.logs.map((line, i) => {
              const isError = line.includes('ERROR:') || line.includes('[SYSTEM] Download cancelled');
              const isSuccess = line.includes('100%') || line.includes('finished successfully');
              const isSystem = line.startsWith('[SYSTEM]');

              return (
                <div
                  key={i}
                  className={`whitespace-pre-wrap leading-relaxed ${
                    isError
                      ? 'text-rose-400 font-semibold'
                      : isSuccess
                      ? 'text-emerald-400 font-semibold'
                      : isSystem
                      ? 'text-purple-400 font-semibold'
                      : 'text-zinc-300'
                  }`}
                >
                  {line}
                </div>
              );
            })
          )}
          <div ref={logEndRef} />
        </div>
      </div>
    </div>
  );
};
