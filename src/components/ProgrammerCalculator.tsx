import { useState, useMemo } from 'react';
import { Copy, Check, Binary, Cpu } from 'lucide-react';
import { soundEngine } from '../utils/audioFeedback';

type BaseType = 'HEX' | 'DEC' | 'OCT' | 'BIN';
type BitLength = 64 | 32 | 16 | 8;

export function ProgrammerCalculator() {
  const [currentVal, setCurrentVal] = useState<bigint>(42n);
  const [activeBase, setActiveBase] = useState<BaseType>('DEC');
  const [bitLength, setBitLength] = useState<BitLength>(32);
  const [copiedBase, setCopiedBase] = useState<string | null>(null);

  // Bit mask depending on bit length
  const mask = useMemo(() => {
    switch (bitLength) {
      case 8:
        return 0xffn;
      case 16:
        return 0xffffn;
      case 32:
        return 0xffffffffn;
      case 64:
      default:
        return 0xffffffffffffffffn;
    }
  }, [bitLength]);

  const maskedVal = useMemo(() => {
    return currentVal & mask;
  }, [currentVal, mask]);

  // Formatted string values in all 4 bases
  const representations = useMemo(() => {
    const decStr = maskedVal.toString(10);
    const hexStr = maskedVal.toString(16).toUpperCase();
    const octStr = maskedVal.toString(8);
    const rawBin = maskedVal.toString(2).padStart(bitLength, '0');
    // Group binary by 4 bits for easy readability
    const binGroups: string[] = [];
    for (let i = 0; i < rawBin.length; i += 4) {
      binGroups.push(rawBin.slice(i, i + 4));
    }
    const binStr = binGroups.join(' ');

    return {
      DEC: decStr,
      HEX: hexStr,
      OCT: octStr,
      BIN: binStr,
      rawBin,
    };
  }, [maskedVal, bitLength]);

  const handleCopy = (base: BaseType, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedBase(base);
    soundEngine.playClick('toggle');
    setTimeout(() => setCopiedBase(null), 1800);
  };

  // Toggle specific bit in the binary representation
  const toggleBit = (bitIndex: number) => {
    soundEngine.playClick('num');
    const bitMask = 1n << BigInt(bitIndex);
    setCurrentVal((prev) => prev ^ bitMask);
  };

  // Digit or Hex input
  const handleInputDigit = (d: string) => {
    soundEngine.playClick('num');
    let radix = 10;
    if (activeBase === 'HEX') radix = 16;
    else if (activeBase === 'OCT') radix = 8;
    else if (activeBase === 'BIN') radix = 2;

    const currentInBase = maskedVal.toString(radix);
    const nextStr = currentInBase === '0' ? d : currentInBase + d;
    try {
      // Parse next value in current radix
      let nextBig = 0n;
      for (const char of nextStr) {
        const val = parseInt(char, radix);
        if (isNaN(val)) return;
        nextBig = nextBig * BigInt(radix) + BigInt(val);
      }
      setCurrentVal(nextBig & mask);
    } catch {
      // Overflow
    }
  };

  const handleBackspace = () => {
    soundEngine.playClick('num');
    let radix = 10;
    if (activeBase === 'HEX') radix = 16;
    else if (activeBase === 'OCT') radix = 8;
    else if (activeBase === 'BIN') radix = 2;

    const currentInBase = maskedVal.toString(radix);
    if (currentInBase.length <= 1) {
      setCurrentVal(0n);
      return;
    }
    const nextStr = currentInBase.slice(0, -1);
    try {
      let nextBig = 0n;
      for (const char of nextStr) {
        const val = parseInt(char, radix);
        nextBig = nextBig * BigInt(radix) + BigInt(val);
      }
      setCurrentVal(nextBig & mask);
    } catch {
      setCurrentVal(0n);
    }
  };

  const handleClear = () => {
    soundEngine.playClick('clear');
    setCurrentVal(0n);
  };

  // Bitwise operator helpers
  const handleBitwise = (op: 'NOT' | 'SHL' | 'SHR' | 'AND10' | 'OR10') => {
    soundEngine.playClick('op');
    switch (op) {
      case 'NOT':
        setCurrentVal((prev) => (~prev) & mask);
        break;
      case 'SHL':
        setCurrentVal((prev) => (prev << 1n) & mask);
        break;
      case 'SHR':
        setCurrentVal((prev) => (prev >> 1n) & mask);
        break;
      case 'AND10':
        setCurrentVal((prev) => (prev & 0xffn) & mask);
        break;
      case 'OR10':
        setCurrentVal((prev) => (prev | 0x0fn) & mask);
        break;
    }
  };

  // Allowed keys for current radix
  const isKeyDisabled = (key: string) => {
    if (activeBase === 'BIN') {
      return !['0', '1'].includes(key);
    }
    if (activeBase === 'OCT') {
      return !['0', '1', '2', '3', '4', '5', '6', '7'].includes(key);
    }
    if (activeBase === 'DEC') {
      return ['A', 'B', 'C', 'D', 'E', 'F'].includes(key);
    }
    return false; // HEX allows all
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-sm space-y-5">
      {/* Top Header: Bit Length Selection */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <Cpu className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">프로그래머 계산기</h2>
        </div>
        <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
          {([64, 32, 16, 8] as const).map((len) => (
            <button
              key={len}
              onClick={() => {
                soundEngine.playClick('toggle');
                setBitLength(len);
              }}
              className={`px-2.5 py-1 text-xs font-mono font-medium rounded-lg transition-colors ${
                bitLength === len
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs font-bold'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              {len === 64 ? 'QWORD' : len === 32 ? 'DWORD' : len === 16 ? 'WORD' : 'BYTE'} ({len}bit)
            </button>
          ))}
        </div>
      </div>

      {/* 4 Radix Display Strip */}
      <div className="space-y-2">
        {(['HEX', 'DEC', 'OCT', 'BIN'] as const).map((base) => {
          const isActive = activeBase === base;
          const val = representations[base];
          return (
            <div
              key={base}
              onClick={() => {
                soundEngine.playClick('toggle');
                setActiveBase(base);
              }}
              className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                isActive
                  ? 'bg-blue-50/70 dark:bg-blue-950/40 border-blue-500/80 shadow-xs'
                  : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <div className="flex items-center gap-3">
                <span
                  className={`text-xs font-mono font-bold px-2 py-0.5 rounded-md ${
                    isActive
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {base}
                </span>
                <span className="font-mono text-sm sm:text-base font-semibold text-slate-900 dark:text-white tabular-nums tracking-wide break-all">
                  {val}
                </span>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleCopy(base, val);
                }}
                className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded transition-colors"
                title={`${base} 복사`}
              >
                {copiedBase === base ? (
                  <Check className="w-4 h-4 text-emerald-500" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </button>
            </div>
          );
        })}
      </div>

      {/* Interactive Bit Board (Click bit to toggle 0 / 1) */}
      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-1.5">
            <Binary className="w-3.5 h-3.5" />
            <span>비트 토글 보드 (각 비트를 클릭하면 0/1 반전)</span>
          </div>
          <span className="font-mono text-[11px]">최상위 비트(MSB) ➔ 최하위 비트(LSB)</span>
        </div>

        <div className="grid grid-cols-8 sm:grid-cols-16 gap-1 p-2 bg-slate-50 dark:bg-slate-950/60 rounded-2xl border border-slate-200 dark:border-slate-800">
          {Array.from({ length: Math.min(bitLength, 32) }).map((_, i) => {
            const bitIndex = Math.min(bitLength, 32) - 1 - i;
            const isSet = (maskedVal & (1n << BigInt(bitIndex))) !== 0n;
            return (
              <button
                key={bitIndex}
                onClick={() => toggleBit(bitIndex)}
                className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-lg border text-center transition-all active:scale-90 ${
                  isSet
                    ? 'bg-blue-600 border-blue-500 text-white font-bold'
                    : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400 dark:text-slate-500'
                }`}
                title={`비트 ${bitIndex}`}
              >
                <span className="text-xs font-mono">{isSet ? '1' : '0'}</span>
                <span className="text-[9px] font-mono opacity-60">{bitIndex}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bitwise Operator Strip */}
      <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 pt-1">
        <button
          onClick={() => handleBitwise('NOT')}
          className="py-2 px-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 font-mono text-xs font-semibold rounded-xl text-slate-800 dark:text-slate-200 transition-colors"
        >
          NOT (~)
        </button>
        <button
          onClick={() => handleBitwise('SHL')}
          className="py-2 px-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 font-mono text-xs font-semibold rounded-xl text-slate-800 dark:text-slate-200 transition-colors"
        >
          LSH (&lt;&lt;)
        </button>
        <button
          onClick={() => handleBitwise('SHR')}
          className="py-2 px-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 font-mono text-xs font-semibold rounded-xl text-slate-800 dark:text-slate-200 transition-colors"
        >
          RSH (&gt;&gt;)
        </button>
        <button
          onClick={() => handleClear()}
          className="py-2 px-3 bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 font-mono text-xs font-semibold rounded-xl hover:bg-red-100 transition-colors"
        >
          CLEAR
        </button>
        <button
          onClick={handleBackspace}
          className="py-2 px-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 font-mono text-xs font-semibold rounded-xl text-slate-800 dark:text-slate-200 transition-colors"
        >
          DEL
        </button>
        <button
          onClick={() => {
            soundEngine.playClick('op');
            setCurrentVal((prev) => (prev * 2n) & mask);
          }}
          className="py-2 px-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 font-mono text-xs font-semibold rounded-xl text-slate-800 dark:text-slate-200 transition-colors"
        >
          × 2
        </button>
      </div>

      {/* Hex/Decimal Keypad */}
      <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 pt-1">
        {['D', 'E', 'F', '7', '8', '9', 'A', 'B', 'C', '4', '5', '6', '1', '2', '3', '0'].map((digit) => {
          const disabled = isKeyDisabled(digit);
          return (
            <button
              key={digit}
              disabled={disabled}
              onClick={() => handleInputDigit(digit)}
              className={`h-11 rounded-xl font-mono text-base font-semibold transition-all active:scale-95 ${
                disabled
                  ? 'opacity-25 bg-slate-100 dark:bg-slate-800 cursor-not-allowed'
                  : ['A', 'B', 'C', 'D', 'E', 'F'].includes(digit)
                  ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 hover:bg-blue-100 border border-blue-200 dark:border-blue-900/50'
                  : 'bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'
              }`}
            >
              {digit}
            </button>
          );
        })}
      </div>
    </div>
  );
}
