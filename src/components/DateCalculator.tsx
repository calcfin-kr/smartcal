import { useState, useMemo } from 'react';
import { Calendar, Plus, Minus, Clock, Heart, Award } from 'lucide-react';
import { soundEngine } from '../utils/audioFeedback';

// toISOString()은 UTC라 한국에서 오전 9시 전에는 어제 날짜가 됩니다.
const toYmd = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export function DateCalculator() {
  const todayStr = toYmd(new Date());

  // Sub-mode: 'diff' (두 날짜 간격), 'dday' (디데이), 'shift' (날짜 더하기/빼기)
  const [mode, setMode] = useState<'dday' | 'diff' | 'shift'>('dday');

  // D-Day State
  const [ddayTitle, setDdayTitle] = useState<string>('중요한 일정');
  const [ddayTarget, setDdayTarget] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    return toYmd(d);
  });

  // Diff State
  const [startDate, setStartDate] = useState<string>(todayStr);
  const [endDate, setEndDate] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() + 100);
    return toYmd(d);
  });
  const [includeEndDay, setIncludeEndDay] = useState<boolean>(true);

  // Shift State
  const [baseDate, setBaseDate] = useState<string>(todayStr);
  const [shiftDays, setShiftDays] = useState<number>(100);
  const [shiftDirection, setShiftDirection] = useState<'add' | 'sub'>('add');

  // D-Day Result
  const ddayResult = useMemo(() => {
    const target = new Date(ddayTarget);
    const today = new Date(todayStr);
    target.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);

    const diffTime = target.getTime() - today.getTime();
    const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

    return {
      days: diffDays,
      isToday: diffDays === 0,
      isFuture: diffDays > 0,
      text: diffDays === 0 ? 'D-Day (오늘)' : diffDays > 0 ? `D-${diffDays}` : `D+${Math.abs(diffDays)}`,
    };
  }, [ddayTarget, todayStr]);

  // Diff Result
  const diffResult = useMemo(() => {
    const s = new Date(startDate);
    const e = new Date(endDate);
    s.setHours(0, 0, 0, 0);
    e.setHours(0, 0, 0, 0);

    const diffTime = Math.abs(e.getTime() - s.getTime());
    let diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
    if (includeEndDay) diffDays += 1;

    const weeks = Math.floor(diffDays / 7);
    const remainingDays = diffDays % 7;
    const months = (diffDays / 30.4375).toFixed(1);

    return {
      totalDays: diffDays,
      weeks,
      remainingDays,
      months,
    };
  }, [startDate, endDate, includeEndDay]);

  // Shift Result
  const shiftResult = useMemo(() => {
    const b = new Date(baseDate);
    const delta = shiftDirection === 'add' ? shiftDays : -shiftDays;
    b.setDate(b.getDate() + delta);

    const dayNames = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];
    const dayName = dayNames[b.getDay()];
    const dateFormatted = `${b.getFullYear()}년 ${b.getMonth() + 1}월 ${b.getDate()}일 (${dayName})`;

    return {
      dateFormatted,
      iso: b.toISOString().slice(0, 10),
    };
  }, [baseDate, shiftDays, shiftDirection]);

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-sm space-y-5">
      {/* Sub Mode Tabs */}
      <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
        <button
          onClick={() => {
            soundEngine.playClick('toggle');
            setMode('dday');
          }}
          className={`flex-1 py-2 text-xs font-medium rounded-lg transition-colors flex items-center justify-center gap-1.5 ${
            mode === 'dday'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
          }`}
        >
          <Award className="w-3.5 h-3.5" />
          디데이 (D-Day)
        </button>
        <button
          onClick={() => {
            soundEngine.playClick('toggle');
            setMode('diff');
          }}
          className={`flex-1 py-2 text-xs font-medium rounded-lg transition-colors flex items-center justify-center gap-1.5 ${
            mode === 'diff'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
          }`}
        >
          <Calendar className="w-3.5 h-3.5" />
          날짜 간격 계산
        </button>
        <button
          onClick={() => {
            soundEngine.playClick('toggle');
            setMode('shift');
          }}
          className={`flex-1 py-2 text-xs font-medium rounded-lg transition-colors flex items-center justify-center gap-1.5 ${
            mode === 'shift'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          날짜 더하기/빼기
        </button>
      </div>

      {/* 1. D-DAY MODE */}
      {mode === 'dday' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-500 dark:text-slate-400 block mb-1">일정 이름</label>
              <input
                type="text"
                value={ddayTitle}
                onChange={(e) => setDdayTitle(e.target.value)}
                placeholder="예: 수능 시험, 연인 기념일, 여행"
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="text-xs text-slate-500 dark:text-slate-400 block mb-1">목표 날짜</label>
              <input
                type="date"
                value={ddayTarget}
                onChange={(e) => setDdayTarget(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
              />
            </div>
          </div>

          {/* D-Day Presets */}
          <div className="flex items-center gap-2 flex-wrap text-xs text-slate-500">
            <span>자주 쓰는 목표일:</span>
            {[
              { label: '100일 뒤', days: 100 },
              { label: '올해 마지막 날 (12/31)', custom: `${new Date().getFullYear()}-12-31` },
              { label: '내년 1월 1일', custom: `${new Date().getFullYear() + 1}-01-01` },
            ].map((p, idx) => (
              <button
                key={idx}
                onClick={() => {
                  soundEngine.playClick('num');
                  if (p.custom) {
                    setDdayTarget(p.custom);
                  } else if (p.days) {
                    const d = new Date();
                    d.setDate(d.getDate() + p.days);
                    setDdayTarget(toYmd(d));
                  }
                }}
                className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg text-slate-700 dark:text-slate-300 transition-colors"
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* Result Card */}
          <div className="bg-gradient-to-br from-blue-500/10 via-slate-50 to-emerald-500/10 dark:from-blue-950/40 dark:via-slate-900 dark:to-emerald-950/40 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 text-center space-y-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {ddayTitle || '선택한 일정'}까지
            </span>
            <div className="text-4xl sm:text-5xl font-mono font-bold text-blue-600 dark:text-blue-400 tracking-tight">
              {ddayResult.text}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {ddayResult.isToday
                ? '오늘이 바로 당일입니다!'
                : ddayResult.isFuture
                ? `앞으로 ${ddayResult.days}일 남았습니다.`
                : `기준일로부터 ${Math.abs(ddayResult.days)}일 지났습니다.`}
            </p>
          </div>
        </div>
      )}

      {/* 2. DATE DIFF MODE */}
      {mode === 'diff' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-500 dark:text-slate-400 block mb-1">시작일</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="text-xs text-slate-500 dark:text-slate-400 block mb-1">종료일</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="includeEnd"
              checked={includeEndDay}
              onChange={(e) => setIncludeEndDay(e.target.checked)}
              className="w-4 h-4 rounded text-blue-600"
            />
            <label htmlFor="includeEnd" className="text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
              시작일과 종료일을 모두 포함하여 계산 (기념일/휴가일수 산정 시 체크)
            </label>
          </div>

          {/* Result Card */}
          <div className="bg-slate-50 dark:bg-slate-800/60 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-baseline justify-between">
              <span className="text-xs text-slate-500 dark:text-slate-400">총 일수</span>
              <span className="text-3xl font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                {diffResult.totalDays} 일
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-200 dark:border-slate-700">
              <div className="p-3 bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700">
                <span className="text-[11px] text-slate-400 block">주 / 일 환산</span>
                <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                  {diffResult.weeks}주 {diffResult.remainingDays}일
                </span>
              </div>
              <div className="p-3 bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700">
                <span className="text-[11px] text-slate-400 block">약 몇 개월</span>
                <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                  약 {diffResult.months}개월
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. SHIFT MODE */}
      {mode === 'shift' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-xs text-slate-500 dark:text-slate-400 block mb-1">기준 날짜</label>
              <input
                type="date"
                value={baseDate}
                onChange={(e) => setBaseDate(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="text-xs text-slate-500 dark:text-slate-400 block mb-1">더하기/빼기</label>
              <div className="grid grid-cols-2 gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
                <button
                  onClick={() => {
                    soundEngine.playClick('toggle');
                    setShiftDirection('add');
                  }}
                  className={`py-1.5 text-xs font-semibold rounded-lg flex items-center justify-center gap-1 ${
                    shiftDirection === 'add' ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-xs' : 'text-slate-500'
                  }`}
                >
                  <Plus className="w-3.5 h-3.5" />
                  이후 (+)
                </button>
                <button
                  onClick={() => {
                    soundEngine.playClick('toggle');
                    setShiftDirection('sub');
                  }}
                  className={`py-1.5 text-xs font-semibold rounded-lg flex items-center justify-center gap-1 ${
                    shiftDirection === 'sub' ? 'bg-white dark:bg-slate-900 text-red-600 shadow-xs' : 'text-slate-500'
                  }`}
                >
                  <Minus className="w-3.5 h-3.5" />
                  이전 (-)
                </button>
              </div>
            </div>
            <div>
              <label className="text-xs text-slate-500 dark:text-slate-400 block mb-1">일수 (며칠)</label>
              <input
                type="number"
                min="0"
                value={shiftDays}
                onChange={(e) => setShiftDays(Math.max(0, Number(e.target.value) || 0))}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-sm font-semibold text-slate-900 dark:text-white tabular-nums"
              />
            </div>
          </div>

          {/* Quick presets for days */}
          <div className="flex items-center gap-2 flex-wrap text-xs text-slate-500">
            <span>자주 찾는 기념일:</span>
            {[
              { label: '50일', d: 50 },
              { label: '100일', d: 100 },
              { label: '200일', d: 200 },
              { label: '300일', d: 300 },
              { label: '1년 (365일)', d: 365 },
            ].map((preset) => (
              <button
                key={preset.d}
                onClick={() => {
                  soundEngine.playClick('num');
                  setShiftDays(preset.d);
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                  shiftDays === preset.d
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/40 text-blue-600 dark:text-blue-300'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>

          {/* Result Card */}
          <div className="bg-slate-50 dark:bg-slate-800/60 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 space-y-1">
            <span className="text-xs text-slate-500 dark:text-slate-400 block">
              기준일로부터 {shiftDays}일 {shiftDirection === 'add' ? '뒤는' : '전은'}
            </span>
            <div className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              {shiftResult.dateFormatted}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
