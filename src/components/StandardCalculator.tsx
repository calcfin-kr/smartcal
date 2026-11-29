import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  Delete,
  Copy,
  Check,
  RotateCcw,
  Volume2,
  VolumeX,
  Sliders,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import {
  evaluateExpression,
  formatDisplayExpression,
  formatNumberWithCommas,
  AngleMode,
  HistoryItem,
} from '../utils/calculatorEngine';
import { soundEngine } from '../utils/audioFeedback';

interface StandardCalculatorProps {
  onSaveHistory: (item: Omit<HistoryItem, 'id' | 'timestamp'>) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  externalInput?: string | null;
  onExternalInputHandled?: () => void;
}

export function StandardCalculator({
  onSaveHistory,
  soundEnabled,
  onToggleSound,
  externalInput,
  onExternalInputHandled,
}: StandardCalculatorProps) {
  const [expression, setExpression] = useState<string>('');
  const [result, setResult] = useState<string>('0');
  const [angleMode, setAngleMode] = useState<AngleMode>('DEG');
  const [showScientific, setShowScientific] = useState<boolean>(false);
  const [memory, setMemory] = useState<number | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [lastCalculated, setLastCalculated] = useState<boolean>(false);

  // If external input provided (e.g. from history drawer)
  useEffect(() => {
    if (externalInput !== undefined && externalInput !== null) {
      if (/^[0-9.-]+$/.test(externalInput)) {
        // If clicking a numeric result from history
        if (lastCalculated || expression === '' || expression === '0') {
          setExpression(externalInput);
        } else {
          setExpression((prev) => prev + externalInput);
        }
      } else {
        // Expression
        setExpression(externalInput);
      }
      setLastCalculated(false);
      onExternalInputHandled?.();
    }
  }, [externalInput, lastCalculated, expression, onExternalInputHandled]);

  // Live evaluated preview
  const livePreview = useMemo(() => {
    if (!expression || expression.trim() === '' || lastCalculated) return null;
    // Don't evaluate if ends with operator or unclosed parenthesis might be valid
    const res = evaluateExpression(expression, angleMode);
    if (res.success && !Number.isNaN(res.result)) {
      return formatNumberWithCommas(res.result);
    }
    return null;
  }, [expression, angleMode, lastCalculated]);

  // Flash active key state for visual feedback
  const triggerKeyVisual = useCallback((keyVal: string) => {
    setActiveKey(keyVal);
    setTimeout(() => {
      setActiveKey((curr) => (curr === keyVal ? null : curr));
    }, 150);
  }, []);

  // Handle number input
  const handleDigit = useCallback((d: string) => {
    soundEngine.playClick('num');
    triggerKeyVisual(d);
    setExpression((prev) => {
      if (lastCalculated) {
        setLastCalculated(false);
        return d;
      }
      if (prev === '0' && d !== '.') return d;
      return prev + d;
    });
  }, [lastCalculated, triggerKeyVisual]);

  // Handle decimal dot
  const handleDot = useCallback(() => {
    soundEngine.playClick('num');
    triggerKeyVisual('.');
    setExpression((prev) => {
      if (lastCalculated) {
        setLastCalculated(false);
        return '0.';
      }
      if (!prev) return '0.';
      // Check last number segment to avoid multiple dots in single number
      const segments = prev.split(/[\+\-\*\/\^\(\)]/);
      const lastSeg = segments[segments.length - 1];
      if (lastSeg && lastSeg.includes('.')) return prev;
      return prev + '.';
    });
  }, [lastCalculated, triggerKeyVisual]);

  // Handle arithmetic operator
  const handleOperator = useCallback((op: string) => {
    soundEngine.playClick('op');
    triggerKeyVisual(op);
    setExpression((prev) => {
      if (lastCalculated) {
        setLastCalculated(false);
        const rawResult = result.replace(/,/g, '');
        if (/^-?\d+(\.\d+)?(e[+-]?\d+)?$/i.test(rawResult)) {
          return rawResult + op;
        }
        return op === '-' ? '-' : '';
      }
      if (!prev) {
        if (op === '-') return '-';
        return '';
      }
      // If previous char is already an operator, replace it (unless it's a minus sign for negative)
      const lastChar = prev.slice(-1);
      if (['+', '-', '*', '/', '^'].includes(lastChar)) {
        return prev.slice(0, -1) + op;
      }
      return prev + op;
    });
  }, [lastCalculated, result, triggerKeyVisual]);

  // Handle Clear / All Clear
  const handleClear = useCallback(() => {
    soundEngine.playClick('clear');
    triggerKeyVisual('AC');
    setExpression('');
    setResult('0');
    setLastCalculated(false);
  }, [triggerKeyVisual]);

  // Handle Backspace
  const handleBackspace = useCallback(() => {
    soundEngine.playClick('num');
    triggerKeyVisual('DEL');
    setExpression((prev) => {
      if (lastCalculated) {
        setLastCalculated(false);
        return '';
      }
      if (prev.length <= 1) return '';
      return prev.slice(0, -1);
    });
  }, [lastCalculated, triggerKeyVisual]);

  // Handle scientific function insertion
  const handleFunction = useCallback((fn: string) => {
    soundEngine.playClick('op');
    triggerKeyVisual(fn);
    setExpression((prev) => {
      if (lastCalculated) {
        setLastCalculated(false);
        const rawResult = result.replace(/,/g, '');
        if (/^-?\d+(\.\d+)?(e[+-]?\d+)?$/i.test(rawResult)) {
          return `${fn}(${rawResult})`;
        }
        return `${fn}(`;
      }
      return `${prev}${fn}(`;
    });
  }, [lastCalculated, result, triggerKeyVisual]);

  // Handle plus/minus sign toggle (±)
  const handlePlusMinus = useCallback(() => {
    soundEngine.playClick('op');
    triggerKeyVisual('±');
    setExpression((prev) => {
      if (!prev || prev === '0') return '-';
      if (prev.startsWith('-')) return prev.slice(1);
      return `-${prev}`;
    });
  }, [triggerKeyVisual]);

  // Handle Calculation Evaluation (=)
  const handleEquals = useCallback(() => {
    soundEngine.playClick('equals');
    triggerKeyVisual('=');
    if (!expression || expression.trim() === '') return;

    const evalRes = evaluateExpression(expression, angleMode);
    if (evalRes.success) {
      const formatted = formatNumberWithCommas(evalRes.result);
      setResult(formatted);
      setLastCalculated(true);
      // Save history
      onSaveHistory({
        expression: formatDisplayExpression(expression),
        result: formatted,
      });
    } else {
      setResult(evalRes.error || '오류');
      setLastCalculated(true);
    }
  }, [expression, angleMode, onSaveHistory, triggerKeyVisual]);

  // Copy result
  const handleCopy = () => {
    soundEngine.playClick('toggle');
    navigator.clipboard.writeText(result.replace(/,/g, ''));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Keyboard binding
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if user is typing in an input or select
      if (['INPUT', 'SELECT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) {
        return;
      }

      const key = e.key;

      if (/^[0-9]$/.test(key)) {
        e.preventDefault();
        handleDigit(key);
      } else if (key === '.') {
        e.preventDefault();
        handleDot();
      } else if (key === '+' || key === '-' || key === '*' || key === '/' || key === '^') {
        e.preventDefault();
        handleOperator(key);
      } else if (key === 'x' || key === 'X') {
        e.preventDefault();
        handleOperator('*');
      } else if (key === 'Enter' || key === '=') {
        e.preventDefault();
        handleEquals();
      } else if (key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (key === 'Escape') {
        e.preventDefault();
        handleClear();
      } else if (key === '(' || key === ')') {
        e.preventDefault();
        soundEngine.playClick('op');
        setExpression((prev) => prev + key);
      } else if (key === '%') {
        e.preventDefault();
        soundEngine.playClick('op');
        setExpression((prev) => prev + '%');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleDigit, handleDot, handleOperator, handleEquals, handleBackspace, handleClear]);

  // Memory operations
  const handleMemory = (action: 'MC' | 'MR' | 'M+' | 'M-' | 'MS') => {
    soundEngine.playClick('toggle');
    const currNum = parseFloat(result.replace(/,/g, '')) || 0;
    switch (action) {
      case 'MC':
        setMemory(null);
        break;
      case 'MR':
        if (memory !== null) {
          handleDigit(String(memory));
        }
        break;
      case 'MS':
        setMemory(currNum);
        break;
      case 'M+':
        setMemory((prev) => (prev ?? 0) + currNum);
        break;
      case 'M-':
        setMemory((prev) => (prev ?? 0) - currNum);
        break;
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-sm space-y-4 max-w-xl mx-auto">
      {/* Top Display & Control Strip */}
      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
        <div className="flex items-center gap-1.5">
          {/* Angle Mode Toggle */}
          <button
            onClick={() => {
              soundEngine.playClick('toggle');
              setAngleMode((m) => (m === 'DEG' ? 'RAD' : 'DEG'));
            }}
            className="px-2 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 font-mono font-semibold text-slate-700 dark:text-slate-200 rounded-md transition-colors"
          >
            {angleMode}
          </button>

          {/* Sound Toggle */}
          <button
            onClick={onToggleSound}
            aria-label={soundEnabled ? '효과음 끄기' : '효과음 켜기'}
            className="p-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-blue-600" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {/* Memory Active Status */}
          {memory !== null && (
            <span className="px-1.5 py-0.5 bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-300 rounded text-[10px] font-mono font-bold">
              M = {memory}
            </span>
          )}
        </div>

        {/* Scientific Mode Toggle */}
        <button
          onClick={() => {
            soundEngine.playClick('toggle');
            setShowScientific(!showScientific);
          }}
          className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
        >
          <Sliders className="w-3.5 h-3.5 text-blue-500" />
          <span>공학용 기능</span>
          {showScientific ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Screen / Display */}
      <div className="bg-slate-50/80 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 sm:p-5 text-right relative overflow-hidden flex flex-col justify-between min-h-[110px]">
        {/* Running Expression */}
        <div className="text-xs sm:text-sm font-mono text-slate-500 dark:text-slate-400 overflow-x-auto whitespace-nowrap scrollbar-none h-6 flex items-center justify-end">
          {formatDisplayExpression(expression) || <span className="text-slate-300 dark:text-slate-700">0</span>}
        </div>

        {/* Live Preview (if typing) */}
        {livePreview && (
          <div className="text-xs font-mono text-blue-600 dark:text-blue-400 tabular-nums">
            ≈ {livePreview}
          </div>
        )}

        {/* Main Result Display */}
        <div className="flex items-baseline justify-end gap-2 mt-1">
          <div
            className={`font-mono font-bold tracking-tight text-slate-950 dark:text-white tabular-nums truncate select-all ${
              result.length > 12 ? 'text-2xl sm:text-3xl' : 'text-3xl sm:text-4xl'
            }`}
          >
            {result}
          </div>

          <button
            onClick={handleCopy}
            className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg transition-colors"
            title="결과 복사"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Memory Bar */}
      <div className="grid grid-cols-5 gap-1.5 pt-1">
        {(['MC', 'MR', 'M+', 'M-', 'MS'] as const).map((mKey) => (
          <button
            key={mKey}
            onClick={() => handleMemory(mKey)}
            className={`py-1.5 text-xs font-mono font-medium rounded-lg transition-colors ${
              mKey === 'MR' && memory !== null
                ? 'bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-200 font-bold'
                : 'bg-slate-100/70 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            {mKey}
          </button>
        ))}
      </div>

      {/* Scientific Extension Panel (Expandable) */}
      {showScientific && (
        <div className="grid grid-cols-5 gap-1.5 p-2 bg-slate-100/70 dark:bg-slate-800/50 rounded-2xl border border-slate-200/60 dark:border-slate-800 animate-fadeIn">
          {[
            { label: 'sin', act: () => handleFunction('sin') },
            { label: 'cos', act: () => handleFunction('cos') },
            { label: 'tan', act: () => handleFunction('tan') },
            { label: 'asin', act: () => handleFunction('asin') },
            { label: 'acos', act: () => handleFunction('acos') },
            { label: 'atan', act: () => handleFunction('atan') },
            { label: '√x', act: () => handleFunction('sqrt') },
            { label: '∛x', act: () => handleFunction('cbrt') },
            { label: 'x²', act: () => handleOperator('^2') },
            { label: 'xʸ', act: () => handleOperator('^') },
            { label: 'ln', act: () => handleFunction('ln') },
            { label: 'log', act: () => handleFunction('log') },
            { label: 'n!', act: () => handleOperator('!') },
            { label: 'π', act: () => handleDigit('π') },
            { label: 'e', act: () => handleDigit('e') },
          ].map((item, idx) => (
            <button
              key={idx}
              onClick={item.act}
              className="py-2.5 text-xs font-mono font-semibold rounded-xl bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-blue-950 hover:text-blue-600 transition-colors shadow-2xs active:scale-95"
            >
              {item.label}
            </button>
          ))}
        </div>
      )}

      {/* Main Standard Keypad */}
      <div className="grid grid-cols-4 gap-2 sm:gap-2.5 pt-1">
        {/* Row 1 */}
        <button
          onClick={handleClear}
          className={`h-13 sm:h-14 rounded-2xl font-semibold text-sm transition-all active:scale-95 ${
            activeKey === 'AC' ? 'scale-95' : ''
          } bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/60 border border-red-200 dark:border-red-900/40`}
        >
          AC
        </button>

        <button
          onClick={handleBackspace}
          className={`h-13 sm:h-14 rounded-2xl font-semibold text-sm transition-all active:scale-95 flex items-center justify-center ${
            activeKey === 'DEL' ? 'scale-95' : ''
          } bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700`}
          title="한 글자 지우기"
        >
          <Delete className="w-5 h-5" />
        </button>

        <button
          onClick={() => {
            soundEngine.playClick('op');
            setExpression((prev) => prev + '%');
          }}
          className="h-13 sm:h-14 rounded-2xl font-mono font-semibold text-base transition-all active:scale-95 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700"
        >
          %
        </button>

        <button
          onClick={() => handleOperator('/')}
          className={`h-13 sm:h-14 rounded-2xl font-mono font-semibold text-xl transition-all active:scale-95 ${
            activeKey === '/' ? 'scale-95 bg-blue-700' : 'bg-blue-600 hover:bg-blue-700'
          } text-white shadow-sm`}
        >
          ÷
        </button>

        {/* Row 2 */}
        <button
          onClick={() => handleDigit('7')}
          className={`h-13 sm:h-14 rounded-2xl font-mono font-semibold text-xl transition-all active:scale-95 ${
            activeKey === '7' ? 'scale-95 bg-slate-200 dark:bg-slate-700' : ''
          } bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700`}
        >
          7
        </button>
        <button
          onClick={() => handleDigit('8')}
          className={`h-13 sm:h-14 rounded-2xl font-mono font-semibold text-xl transition-all active:scale-95 ${
            activeKey === '8' ? 'scale-95 bg-slate-200 dark:bg-slate-700' : ''
          } bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700`}
        >
          8
        </button>
        <button
          onClick={() => handleDigit('9')}
          className={`h-13 sm:h-14 rounded-2xl font-mono font-semibold text-xl transition-all active:scale-95 ${
            activeKey === '9' ? 'scale-95 bg-slate-200 dark:bg-slate-700' : ''
          } bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700`}
        >
          9
        </button>
        <button
          onClick={() => handleOperator('*')}
          className={`h-13 sm:h-14 rounded-2xl font-mono font-semibold text-xl transition-all active:scale-95 ${
            activeKey === '*' ? 'scale-95 bg-blue-700' : 'bg-blue-600 hover:bg-blue-700'
          } text-white shadow-sm`}
        >
          ×
        </button>

        {/* Row 3 */}
        <button
          onClick={() => handleDigit('4')}
          className={`h-13 sm:h-14 rounded-2xl font-mono font-semibold text-xl transition-all active:scale-95 ${
            activeKey === '4' ? 'scale-95 bg-slate-200 dark:bg-slate-700' : ''
          } bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700`}
        >
          4
        </button>
        <button
          onClick={() => handleDigit('5')}
          className={`h-13 sm:h-14 rounded-2xl font-mono font-semibold text-xl transition-all active:scale-95 ${
            activeKey === '5' ? 'scale-95 bg-slate-200 dark:bg-slate-700' : ''
          } bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700`}
        >
          5
        </button>
        <button
          onClick={() => handleDigit('6')}
          className={`h-13 sm:h-14 rounded-2xl font-mono font-semibold text-xl transition-all active:scale-95 ${
            activeKey === '6' ? 'scale-95 bg-slate-200 dark:bg-slate-700' : ''
          } bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700`}
        >
          6
        </button>
        <button
          onClick={() => handleOperator('-')}
          className={`h-13 sm:h-14 rounded-2xl font-mono font-semibold text-xl transition-all active:scale-95 ${
            activeKey === '-' ? 'scale-95 bg-blue-700' : 'bg-blue-600 hover:bg-blue-700'
          } text-white shadow-sm`}
        >
          −
        </button>

        {/* Row 4 */}
        <button
          onClick={() => handleDigit('1')}
          className={`h-13 sm:h-14 rounded-2xl font-mono font-semibold text-xl transition-all active:scale-95 ${
            activeKey === '1' ? 'scale-95 bg-slate-200 dark:bg-slate-700' : ''
          } bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700`}
        >
          1
        </button>
        <button
          onClick={() => handleDigit('2')}
          className={`h-13 sm:h-14 rounded-2xl font-mono font-semibold text-xl transition-all active:scale-95 ${
            activeKey === '2' ? 'scale-95 bg-slate-200 dark:bg-slate-700' : ''
          } bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700`}
        >
          2
        </button>
        <button
          onClick={() => handleDigit('3')}
          className={`h-13 sm:h-14 rounded-2xl font-mono font-semibold text-xl transition-all active:scale-95 ${
            activeKey === '3' ? 'scale-95 bg-slate-200 dark:bg-slate-700' : ''
          } bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700`}
        >
          3
        </button>
        <button
          onClick={() => handleOperator('+')}
          className={`h-13 sm:h-14 rounded-2xl font-mono font-semibold text-xl transition-all active:scale-95 ${
            activeKey === '+' ? 'scale-95 bg-blue-700' : 'bg-blue-600 hover:bg-blue-700'
          } text-white shadow-sm`}
        >
          +
        </button>

        {/* Row 5 */}
        <button
          onClick={handlePlusMinus}
          className="h-13 sm:h-14 rounded-2xl font-mono font-semibold text-base transition-all active:scale-95 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700"
          title="부호 바꾸기 (±)"
        >
          ±
        </button>
        <button
          onClick={() => handleDigit('0')}
          className={`h-13 sm:h-14 rounded-2xl font-mono font-semibold text-xl transition-all active:scale-95 ${
            activeKey === '0' ? 'scale-95 bg-slate-200 dark:bg-slate-700' : ''
          } bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700`}
        >
          0
        </button>
        <button
          onClick={handleDot}
          className={`h-13 sm:h-14 rounded-2xl font-mono font-semibold text-xl transition-all active:scale-95 ${
            activeKey === '.' ? 'scale-95 bg-slate-200 dark:bg-slate-700' : ''
          } bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700`}
        >
          .
        </button>
        <button
          onClick={handleEquals}
          className={`h-13 sm:h-14 rounded-2xl font-mono font-bold text-2xl transition-all active:scale-95 ${
            activeKey === '=' ? 'scale-95 bg-emerald-700' : 'bg-emerald-600 hover:bg-emerald-700'
          } text-white shadow-md`}
        >
          =
        </button>
      </div>

      {/* Brackets Quick Row */}
      <div className="grid grid-cols-2 gap-2 pt-1">
        <button
          onClick={() => {
            soundEngine.playClick('op');
            setExpression((prev) => prev + '(');
          }}
          className="py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-mono text-sm font-semibold transition-colors"
        >
          ( 여는 괄호
        </button>
        <button
          onClick={() => {
            soundEngine.playClick('op');
            setExpression((prev) => prev + ')');
          }}
          className="py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-mono text-sm font-semibold transition-colors"
        >
          ) 닫는 괄호
        </button>
      </div>
    </div>
  );
}
