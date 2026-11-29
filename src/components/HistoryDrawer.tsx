import { useState } from 'react';
import { HistoryItem } from '../utils/calculatorEngine';
import { soundEngine } from '../utils/audioFeedback';
import { Trash2, Copy, Check, CornerDownLeft, Edit2, Download, Clock } from 'lucide-react';

interface HistoryDrawerProps {
  items: HistoryItem[];
  onSelectExpression: (expr: string) => void;
  onSelectResult: (val: string) => void;
  onClearHistory: () => void;
  onDeleteItem: (id: string) => void;
  onUpdateNote: (id: string, note: string) => void;
}

export function HistoryDrawer({
  items,
  onSelectExpression,
  onSelectResult,
  onClearHistory,
  onDeleteItem,
  onUpdateNote,
}: HistoryDrawerProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [tempNote, setTempNote] = useState<string>('');
  const [confirmClear, setConfirmClear] = useState<boolean>(false);

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    soundEngine.playClick('toggle');
    setTimeout(() => setCopiedId(null), 1800);
  };

  const handleExport = () => {
    soundEngine.playClick('toggle');
    if (items.length === 0) return;
    const lines = items.map((item) => {
      const date = new Date(item.timestamp).toLocaleString('ko-KR');
      const noteStr = item.note ? ` [메모: ${item.note}]` : '';
      return `${date} | ${item.expression} = ${item.result}${noteStr}`;
    });
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `계산기록_${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const formatRelativeTime = (timestamp: number) => {
    const diff = Math.floor((Date.now() - timestamp) / 1000);
    if (diff < 60) return '방금 전';
    if (diff < 3600) return `${Math.floor(diff / 60)}분 전`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}시간 전`;
    return new Date(timestamp).toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' });
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm flex flex-col h-full min-h-[420px]">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 shrink-0">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-slate-500" />
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">계산 기록 ({items.length})</h3>
        </div>
        <div className="flex items-center gap-1">
          {items.length > 0 && (
            <>
              <button
                onClick={handleExport}
                className="p-1.5 text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                title="텍스트 파일로 내보내기"
              >
                <Download className="w-3.5 h-3.5" />
              </button>
              {confirmClear ? (
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => {
                      soundEngine.playClick('clear');
                      onClearHistory();
                      setConfirmClear(false);
                    }}
                    className="px-2 py-1 text-[11px] font-medium bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
                  >
                    삭제
                  </button>
                  <button
                    onClick={() => setConfirmClear(false)}
                    className="px-2 py-1 text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-md hover:bg-slate-200 transition-colors"
                  >
                    취소
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => {
                    soundEngine.playClick('clear');
                    setConfirmClear(true);
                  }}
                  className="p-1.5 text-xs text-red-500 hover:text-red-700 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
                  title="전체 기록 삭제"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto space-y-2.5 py-3 pr-1">
        {items.length === 0 ? (
          <div className="h-full min-h-[200px] flex flex-col items-center justify-center text-center text-slate-400 dark:text-slate-500 space-y-1">
            <p className="text-xs">아직 저장된 계산 기록이 없습니다.</p>
            <p className="text-[11px]">계산기에서 = 버튼을 누르면 기록됩니다.</p>
          </div>
        ) : (
          items.map((item) => (
            <div
              key={item.id}
              className="p-3 bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100/70 dark:hover:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-800/80 transition-colors group space-y-1.5"
            >
              {/* Meta & timestamp */}
              <div className="flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-500">
                <span>{formatRelativeTime(item.timestamp)}</span>
                <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => {
                      setEditingId(item.id);
                      setTempNote(item.note || '');
                    }}
                    className="p-1 hover:text-slate-700 dark:hover:text-slate-300 rounded"
                    title="메모 추가/수정"
                  >
                    <Edit2 className="w-3 h-3" />
                  </button>
                  <button
                    onClick={() => {
                      soundEngine.playClick('clear');
                      onDeleteItem(item.id);
                    }}
                    className="p-1 hover:text-red-600 rounded"
                    title="항목 삭제"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>

              {/* Note (if exists or editing) */}
              {editingId === item.id ? (
                <div className="flex items-center gap-1 pt-1">
                  <input
                    type="text"
                    value={tempNote}
                    onChange={(e) => setTempNote(e.target.value)}
                    placeholder="메모 입력 (예: 식비, 월세)"
                    className="flex-1 px-2 py-1 text-xs bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-md focus:outline-none"
                    autoFocus
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        onUpdateNote(item.id, tempNote);
                        setEditingId(null);
                      } else if (e.key === 'Escape') {
                        setEditingId(null);
                      }
                    }}
                  />
                  <button
                    onClick={() => {
                      onUpdateNote(item.id, tempNote);
                      setEditingId(null);
                    }}
                    className="px-2 py-1 bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs rounded-md"
                  >
                    저장
                  </button>
                </div>
              ) : item.note ? (
                <div className="text-xs text-blue-600 dark:text-blue-400 font-medium">
                  #{item.note}
                </div>
              ) : null}

              {/* Expression */}
              <div
                onClick={() => {
                  soundEngine.playClick('num');
                  onSelectExpression(item.expression);
                }}
                className="text-xs text-slate-500 dark:text-slate-400 font-mono truncate cursor-pointer hover:text-blue-600 transition-colors"
                title="수식 다시 불러오기"
              >
                {item.expression}
              </div>

              {/* Result & Actions */}
              <div className="flex items-center justify-between pt-0.5">
                <span
                  onClick={() => {
                    soundEngine.playClick('num');
                    onSelectResult(item.result);
                  }}
                  className="text-base font-mono font-bold text-slate-900 dark:text-white tabular-nums cursor-pointer hover:text-blue-600 transition-colors"
                  title="결과값 계산기에 넣기"
                >
                  = {item.result}
                </span>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleCopy(item.id, item.result)}
                    className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded transition-colors"
                    title="결과값 복사"
                  >
                    {copiedId === item.id ? (
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                  <button
                    onClick={() => {
                      soundEngine.playClick('num');
                      onSelectResult(item.result);
                    }}
                    className="p-1.5 text-slate-400 hover:text-blue-600 rounded transition-colors"
                    title="결과값을 수식 끝에 추가"
                  >
                    <CornerDownLeft className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
