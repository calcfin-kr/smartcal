import { useState, useMemo } from 'react';
import {
  ArrowLeftRight,
  Copy,
  Check,
  Sparkles,
  Building2,
  Activity,
  Fuel,
  Layers,
} from 'lucide-react';
import { soundEngine } from '../utils/audioFeedback';

export type UnitCategory = 'area' | 'length' | 'weight' | 'volume' | 'temp' | 'data' | 'speed';
type ConverterView = 'units' | 'real_estate' | 'bmi' | 'fuel';

interface UnitDefinition {
  id: string;
  name: string;
  symbol: string;
  toBase: (v: number) => number;
  fromBase: (v: number) => number;
}

const CATEGORIES: { id: UnitCategory; label: string }[] = [
  { id: 'area', label: '면적 (평/㎡)' },
  { id: 'length', label: '길이 (cm/m/자)' },
  { id: 'weight', label: '무게 (g/kg/돈/근)' },
  { id: 'volume', label: '부피 (mL/L/되/말)' },
  { id: 'temp', label: '온도 (℃/℉)' },
  { id: 'data', label: '데이터 (MB/GB/TB)' },
  { id: 'speed', label: '속도 (km/h/knot)' },
];

const UNIT_SYSTEM: Record<UnitCategory, UnitDefinition[]> = {
  area: [
    { id: 'pyeong', name: '평', symbol: '평', toBase: (v) => v * 3.305785, fromBase: (v) => v / 3.305785 },
    { id: 'sqm', name: '제곱미터', symbol: '㎡', toBase: (v) => v, fromBase: (v) => v },
    { id: 'sqft', name: '평방피트', symbol: 'ft²', toBase: (v) => v * 0.092903, fromBase: (v) => v / 0.092903 },
    { id: 'ha', name: '헥타르', symbol: 'ha', toBase: (v) => v * 10000, fromBase: (v) => v / 10000 },
    { id: 'acre', name: '에이커', symbol: 'ac', toBase: (v) => v * 4046.856, fromBase: (v) => v / 4046.856 },
  ],
  length: [
    { id: 'cm', name: '센티미터', symbol: 'cm', toBase: (v) => v * 0.01, fromBase: (v) => v / 0.01 },
    { id: 'm', name: '미터', symbol: 'm', toBase: (v) => v, fromBase: (v) => v },
    { id: 'km', name: '킬로미터', symbol: 'km', toBase: (v) => v * 1000, fromBase: (v) => v / 1000 },
    { id: 'in', name: '인치', symbol: 'in', toBase: (v) => v * 0.0254, fromBase: (v) => v / 0.0254 },
    { id: 'ft', name: '피트', symbol: 'ft', toBase: (v) => v * 0.3048, fromBase: (v) => v / 0.3048 },
    { id: 'yd', name: '야드', symbol: 'yd', toBase: (v) => v * 0.9144, fromBase: (v) => v / 0.9144 },
    { id: 'mi', name: '마일', symbol: 'mi', toBase: (v) => v * 1609.344, fromBase: (v) => v / 1609.344 },
    { id: 'ja', name: '자 (척, 30.3cm)', symbol: '자', toBase: (v) => v * 0.30303, fromBase: (v) => v / 0.30303 },
  ],
  weight: [
    { id: 'g', name: '그램', symbol: 'g', toBase: (v) => v * 0.001, fromBase: (v) => v / 0.001 },
    { id: 'kg', name: '킬로그램', symbol: 'kg', toBase: (v) => v, fromBase: (v) => v },
    { id: 'don', name: '돈 (금/은 3.75g)', symbol: '돈', toBase: (v) => v * 0.00375, fromBase: (v) => v / 0.00375 },
    { id: 'nyang', name: '냥 (37.5g)', symbol: '냥', toBase: (v) => v * 0.0375, fromBase: (v) => v / 0.0375 },
    { id: 'geun_meat', name: '근 (육류 600g)', symbol: '근(육류)', toBase: (v) => v * 0.6, fromBase: (v) => v / 0.6 },
    { id: 'geun_veg', name: '근 (채소 375g)', symbol: '근(채소)', toBase: (v) => v * 0.375, fromBase: (v) => v / 0.375 },
    { id: 'lb', name: '파운드', symbol: 'lb', toBase: (v) => v * 0.453592, fromBase: (v) => v / 0.453592 },
    { id: 'oz', name: '온스', symbol: 'oz', toBase: (v) => v * 0.0283495, fromBase: (v) => v / 0.0283495 },
  ],
  volume: [
    { id: 'ml', name: '밀리리터', symbol: 'mL', toBase: (v) => v * 0.001, fromBase: (v) => v / 0.001 },
    { id: 'l', name: '리터', symbol: 'L', toBase: (v) => v, fromBase: (v) => v },
    { id: 'cup_kr', name: '종이컵 (200mL)', symbol: '컵(KR)', toBase: (v) => v * 0.2, fromBase: (v) => v / 0.2 },
    { id: 'doe', name: '되 (1.8L)', symbol: '되', toBase: (v) => v * 1.8, fromBase: (v) => v / 1.8 },
    { id: 'mal', name: '말 (18L)', symbol: '말', toBase: (v) => v * 18, fromBase: (v) => v / 18 },
    { id: 'gal_us', name: '갤런 (US)', symbol: 'gal', toBase: (v) => v * 3.78541, fromBase: (v) => v / 3.78541 },
  ],
  temp: [
    { id: 'c', name: '섭씨', symbol: '℃', toBase: (v) => v, fromBase: (v) => v },
    { id: 'f', name: '화씨', symbol: '℉', toBase: (v) => ((v - 32) * 5) / 9, fromBase: (v) => (v * 9) / 5 + 32 },
    { id: 'k', name: '켈빈', symbol: 'K', toBase: (v) => v - 273.15, fromBase: (v) => v + 273.15 },
  ],
  data: [
    { id: 'mb', name: '메가바이트', symbol: 'MB', toBase: (v) => v * 1024 * 1024, fromBase: (v) => v / (1024 * 1024) },
    { id: 'gb', name: '기가바이트', symbol: 'GB', toBase: (v) => v * 1024 * 1024 * 1024, fromBase: (v) => v / (1024 * 1024 * 1024) },
    { id: 'tb', name: '테라바이트', symbol: 'TB', toBase: (v) => v * Math.pow(1024, 4), fromBase: (v) => v / Math.pow(1024, 4) },
    { id: 'kb', name: '킬로바이트', symbol: 'KB', toBase: (v) => v * 1024, fromBase: (v) => v / 1024 },
  ],
  speed: [
    { id: 'kmh', name: '킬로미터/시', symbol: 'km/h', toBase: (v) => v / 3.6, fromBase: (v) => v * 3.6 },
    { id: 'ms', name: '미터/초', symbol: 'm/s', toBase: (v) => v, fromBase: (v) => v },
    { id: 'mph', name: '마일/시', symbol: 'mph', toBase: (v) => v * 0.44704, fromBase: (v) => v / 0.44704 },
    { id: 'knot', name: '노트', symbol: 'kn', toBase: (v) => v * 0.514444, fromBase: (v) => v / 0.514444 },
  ],
};

const AREA_PRESETS = [
  { label: '전용 59㎡ (24평형)', value: 59, unitId: 'sqm' },
  { label: '전용 84㎡ (34평형)', value: 84, unitId: 'sqm' },
  { label: '32평 아파트', value: 32, unitId: 'pyeong' },
  { label: '10평 원룸', value: 10, unitId: 'pyeong' },
];

export function UnitConverter() {
  const [currentView, setCurrentView] = useState<ConverterView>('units');

  // Units State
  const [category, setCategory] = useState<UnitCategory>('area');
  const [inputValue, setInputValue] = useState<string>('34');
  const [fromUnitId, setFromUnitId] = useState<string>('pyeong');
  const [toUnitId, setToUnitId] = useState<string>('sqm');
  const [copied, setCopied] = useState<boolean>(false);

  // Real Estate State (평당가 / 전용률)
  const [reSupplyArea, setReSupplyArea] = useState<number>(112.4); // 공급면적 ㎡ (약 34평)
  const [reExclusiveArea, setReExclusiveArea] = useState<number>(84.9); // 전용면적 ㎡
  const [rePrice, setRePrice] = useState<number>(950000000); // 매매가 9억 5천만원

  // BMI State
  const [bmiHeight, setBmiHeight] = useState<number>(175); // cm
  const [bmiWeight, setBmiWeight] = useState<number>(68); // kg
  const [bmiAge, setBmiAge] = useState<number>(29);
  const [bmiGender, setBmiGender] = useState<'male' | 'female'>('male');

  // Fuel State
  const [fuelDistance, setFuelDistance] = useState<number>(120); // km
  const [fuelEfficiency, setFuelEfficiency] = useState<number>(13.5); // km/L
  const [fuelPricePerLiter, setFuelPricePerLiter] = useState<number>(1680); // 원/L
  const [fuelPassengers, setFuelPassengers] = useState<number>(2);

  const units = UNIT_SYSTEM[category];

  const handleCategoryChange = (cat: UnitCategory) => {
    soundEngine.playClick('toggle');
    setCategory(cat);
    const catUnits = UNIT_SYSTEM[cat];
    setFromUnitId(catUnits[0].id);
    setToUnitId(catUnits[1]?.id || catUnits[0].id);
    if (cat === 'area') setInputValue('34');
    else if (cat === 'temp') setInputValue('36.5');
    else if (cat === 'weight') setInputValue('1');
    else setInputValue('100');
  };

  const handleSwap = () => {
    soundEngine.playClick('op');
    const prevFrom = fromUnitId;
    setFromUnitId(toUnitId);
    setToUnitId(prevFrom);
  };

  const convertedResult = useMemo(() => {
    const num = parseFloat(inputValue);
    if (isNaN(num)) return '';

    const fromUnit = units.find((u) => u.id === fromUnitId);
    const toUnit = units.find((u) => u.id === toUnitId);

    if (!fromUnit || !toUnit) return '';

    const baseVal = fromUnit.toBase(num);
    const targetVal = toUnit.fromBase(baseVal);

    if (Math.abs(targetVal) < 0.000001 && targetVal !== 0) {
      return targetVal.toExponential(4);
    }

    return targetVal.toLocaleString('ko-KR', {
      maximumFractionDigits: 4,
    });
  }, [inputValue, fromUnitId, toUnitId, units]);

  // Real estate calculation
  const reResult = useMemo(() => {
    const supplyPyeong = (reSupplyArea * 0.3025).toFixed(1);
    const exclusivePyeong = (reExclusiveArea * 0.3025).toFixed(1);
    const exclusiveRate = reSupplyArea > 0 ? ((reExclusiveArea / reSupplyArea) * 100).toFixed(1) : '0';
    const pyeongNum = parseFloat(supplyPyeong) || 1;
    const pricePerPyeong = Math.round(rePrice / pyeongNum);
    return {
      supplyPyeong,
      exclusivePyeong,
      exclusiveRate,
      pricePerPyeong,
    };
  }, [reSupplyArea, reExclusiveArea, rePrice]);

  // BMI & BMR calculation
  const bmiResult = useMemo(() => {
    const hMeter = bmiHeight / 100;
    if (hMeter <= 0 || bmiWeight <= 0) return { bmi: 0, status: '측정 불가', color: 'text-slate-500', bmr: 0 };
    const bmiVal = Number((bmiWeight / (hMeter * hMeter)).toFixed(1));

    // 대한비만학회 기준
    let status = '정상 체중';
    let color = 'text-emerald-600 dark:text-emerald-400';
    if (bmiVal < 18.5) {
      status = '저체중';
      color = 'text-blue-500';
    } else if (bmiVal >= 18.5 && bmiVal < 23) {
      status = '정상 체중';
      color = 'text-emerald-600 dark:text-emerald-400';
    } else if (bmiVal >= 23 && bmiVal < 25) {
      status = '비만 전단계 (과체중)';
      color = 'text-amber-500';
    } else if (bmiVal >= 25 && bmiVal < 30) {
      status = '1단계 비만';
      color = 'text-orange-600';
    } else if (bmiVal >= 30 && bmiVal < 35) {
      status = '2단계 비만';
      color = 'text-red-500';
    } else {
      status = '3단계 고도비만';
      color = 'text-rose-600 font-bold';
    }

    // Harris-Benedict BMR
    let bmr = 0;
    if (bmiGender === 'male') {
      bmr = Math.round(66.5 + 13.75 * bmiWeight + 5.003 * bmiHeight - 6.75 * bmiAge);
    } else {
      bmr = Math.round(655.1 + 9.563 * bmiWeight + 1.85 * bmiHeight - 4.676 * bmiAge);
    }

    // 적정 표준 체중 범위 (BMI 18.5 ~ 22.9)
    const minWeight = (18.5 * hMeter * hMeter).toFixed(1);
    const maxWeight = (22.9 * hMeter * hMeter).toFixed(1);

    return { bmi: bmiVal, status, color, bmr, standardRange: `${minWeight} ~ ${maxWeight} kg` };
  }, [bmiHeight, bmiWeight, bmiAge, bmiGender]);

  // Fuel calculation
  const fuelResult = useMemo(() => {
    if (fuelEfficiency <= 0) return { totalFuel: 0, totalCost: 0, costPerKm: 0, perPerson: 0 };
    const totalFuel = parseFloat((fuelDistance / fuelEfficiency).toFixed(2));
    const totalCost = Math.round(totalFuel * fuelPricePerLiter);
    const costPerKm = Math.round(totalCost / (fuelDistance || 1));
    const perPerson = Math.round(totalCost / Math.max(1, fuelPassengers));
    return { totalFuel, totalCost, costPerKm, perPerson };
  }, [fuelDistance, fuelEfficiency, fuelPricePerLiter, fuelPassengers]);

  return (
    <div className="space-y-6">
      {/* Top View Selector Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-none">
        {[
          { id: 'units', label: '단위 변환기', icon: Layers },
          { id: 'real_estate', label: '부동산 평수 & 평당가', icon: Building2 },
          { id: 'bmi', label: 'BMI 비만도 & 기초대사량', icon: Activity },
          { id: 'fuel', label: '주유비 & 자동차 연비', icon: Fuel },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = currentView === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => {
                soundEngine.playClick('toggle');
                setCurrentView(tab.id as ConverterView);
              }}
              className={`flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors ${
                isActive
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-sm font-semibold'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* 1. STANDARD UNITS VIEW */}
      {currentView === 'units' && (
        <div className="space-y-5">
          {/* Sub categories */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {CATEGORIES.map((cat) => {
              const isActive = category === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => handleCategoryChange(cat.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-xs font-semibold'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-sm space-y-5">
            <div>
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1.5">
                <span>변환할 값</span>
                <span>단위 선택</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <input
                  type="number"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="0"
                  className="sm:col-span-2 px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-lg font-mono font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 tabular-nums"
                />
                <select
                  value={fromUnitId}
                  onChange={(e) => {
                    soundEngine.playClick('toggle');
                    setFromUnitId(e.target.value);
                  }}
                  className="px-3 py-3 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium text-slate-900 dark:text-white cursor-pointer"
                >
                  {units.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name} ({u.symbol})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center justify-center">
              <button
                onClick={handleSwap}
                aria-label="단위 맞바꾸기"
                className="p-2.5 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-transform active:scale-90"
              >
                <ArrowLeftRight className="w-4 h-4" />
              </button>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1.5">
                <span>변환 결과</span>
                <span>목표 단위</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div className="sm:col-span-2 px-4 py-3 bg-blue-50/60 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/50 rounded-xl flex items-center justify-between">
                  <span className="text-xl font-mono font-bold text-blue-900 dark:text-blue-300 tabular-nums truncate">
                    {convertedResult || '0'}
                  </span>
                  <button
                    onClick={() => {
                      if (!convertedResult) return;
                      const fromUnit = units.find((u) => u.id === fromUnitId);
                      const toUnit = units.find((u) => u.id === toUnitId);
                      navigator.clipboard.writeText(`${inputValue} ${fromUnit?.symbol} = ${convertedResult} ${toUnit?.symbol}`);
                      setCopied(true);
                      setTimeout(() => setCopied(false), 2000);
                    }}
                    disabled={!convertedResult}
                    className="p-1.5 text-blue-600 dark:text-blue-400 hover:text-blue-800 rounded"
                    title="결과 복사"
                  >
                    {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
                <select
                  value={toUnitId}
                  onChange={(e) => {
                    soundEngine.playClick('toggle');
                    setToUnitId(e.target.value);
                  }}
                  className="px-3 py-3 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium text-slate-900 dark:text-white cursor-pointer"
                >
                  {units.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name} ({u.symbol})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Area Presets */}
            {category === 'area' && (
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  <span>자주 찾는 아파트 평수 프리셋</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {AREA_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      onClick={() => {
                        soundEngine.playClick('num');
                        setInputValue(String(preset.value));
                        setFromUnitId(preset.unitId);
                        setToUnitId(preset.unitId === 'sqm' ? 'pyeong' : 'sqm');
                      }}
                      className="px-2.5 py-1.5 text-xs text-left bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-300"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 2. REAL ESTATE AREA & PRICE PER PYEONG */}
      {currentView === 'real_estate' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-sm space-y-5">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">부동산 평수 환산 및 평당 매매가 계산기</h3>
            <p className="text-[11px] text-slate-400">공급면적, 전용면적 기준 실평수 환산 및 전용률(%), 평당 단가 계산</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-xs text-slate-500 dark:text-slate-400 block mb-1">공급면적 (분양면적, ㎡)</label>
              <input
                type="number"
                step="0.1"
                value={reSupplyArea || ''}
                onChange={(e) => setReSupplyArea(Number(e.target.value) || 0)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-sm font-semibold text-slate-900 dark:text-white tabular-nums"
              />
            </div>
            <div>
              <label className="text-xs text-slate-500 dark:text-slate-400 block mb-1">전용면적 (실주거, ㎡)</label>
              <input
                type="number"
                step="0.1"
                value={reExclusiveArea || ''}
                onChange={(e) => setReExclusiveArea(Number(e.target.value) || 0)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-sm font-semibold text-slate-900 dark:text-white tabular-nums"
              />
            </div>
            <div>
              <label className="text-xs text-slate-500 dark:text-slate-400 block mb-1">매매가 / 분양가 (원)</label>
              <input
                type="number"
                value={rePrice || ''}
                onChange={(e) => setRePrice(Number(e.target.value) || 0)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-sm font-semibold text-slate-900 dark:text-white tabular-nums"
              />
            </div>
          </div>

          {/* Result Card */}
          <div className="bg-slate-50 dark:bg-slate-800/60 rounded-2xl p-5 border border-slate-100 dark:border-slate-800 space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="p-3 bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700">
                <span className="text-[11px] text-slate-400 block">공급 평수 (분양 평수)</span>
                <span className="text-lg font-mono font-bold text-slate-900 dark:text-white">
                  {reResult.supplyPyeong} 평
                </span>
              </div>
              <div className="p-3 bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700">
                <span className="text-[11px] text-slate-400 block">전용 평수 (실평수)</span>
                <span className="text-lg font-mono font-bold text-blue-600 dark:text-blue-400">
                  {reResult.exclusivePyeong} 평
                </span>
              </div>
              <div className="p-3 bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700">
                <span className="text-[11px] text-slate-400 block">전용률</span>
                <span className="text-lg font-mono font-bold text-emerald-600 dark:text-emerald-400">
                  {reResult.exclusiveRate}%
                </span>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-400 block">공급 평당 매매 단가</span>
                <span className="text-xl sm:text-2xl font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                  평당 {reResult.pricePerPyeong.toLocaleString()} 원
                </span>
              </div>
              <span className="text-xs font-mono text-slate-500">
                (약 {(reResult.pricePerPyeong / 10000).toFixed(0)}만원 / 평)
              </span>
            </div>
          </div>
        </div>
      )}

      {/* 3. BMI & BMR CALCULATOR */}
      {currentView === 'bmi' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-sm space-y-5">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">신체 지수 (BMI) & 기초대사량 (BMR) 계산기</h3>
            <p className="text-[11px] text-slate-400">대한비만학회 비만도 기준 및 해리스-베네딕트 기초대사량</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="text-xs text-slate-500 dark:text-slate-400 block mb-1">성별</label>
              <div className="grid grid-cols-2 gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
                <button
                  onClick={() => setBmiGender('male')}
                  className={`py-1 text-xs font-medium rounded-lg ${
                    bmiGender === 'male' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs' : 'text-slate-500'
                  }`}
                >
                  남성
                </button>
                <button
                  onClick={() => setBmiGender('female')}
                  className={`py-1 text-xs font-medium rounded-lg ${
                    bmiGender === 'female' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs' : 'text-slate-500'
                  }`}
                >
                  여성
                </button>
              </div>
            </div>
            <div>
              <label className="text-xs text-slate-500 dark:text-slate-400 block mb-1">나이 (만)</label>
              <input
                type="number"
                value={bmiAge || ''}
                onChange={(e) => setBmiAge(Number(e.target.value) || 0)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-sm font-semibold text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="text-xs text-slate-500 dark:text-slate-400 block mb-1">키 (cm)</label>
              <input
                type="number"
                value={bmiHeight || ''}
                onChange={(e) => setBmiHeight(Number(e.target.value) || 0)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-sm font-semibold text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="text-xs text-slate-500 dark:text-slate-400 block mb-1">체중 (kg)</label>
              <input
                type="number"
                value={bmiWeight || ''}
                onChange={(e) => setBmiWeight(Number(e.target.value) || 0)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-sm font-semibold text-slate-900 dark:text-white"
              />
            </div>
          </div>

          {/* BMI Result Card */}
          <div className="bg-slate-50 dark:bg-slate-800/60 rounded-2xl p-5 border border-slate-100 dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-500 dark:text-slate-400">BMI 체질량지수</span>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-mono font-bold text-slate-900 dark:text-white">
                    {bmiResult.bmi}
                  </span>
                  <span className={`text-base font-semibold ${bmiResult.color}`}>
                    {bmiResult.status}
                  </span>
                </div>
              </div>
              <div className="text-right">
                <span className="text-xs text-slate-500 dark:text-slate-400">기초대사량 (BMR)</span>
                <div className="text-xl font-mono font-bold text-blue-600 dark:text-blue-400">
                  {bmiResult.bmr} kcal
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs text-slate-500">
              <span>내 키({bmiHeight}cm)에 맞는 정상 체중 범위</span>
              <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                {bmiResult.standardRange}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* 4. FUEL & VEHICLE CALCULATOR */}
      {currentView === 'fuel' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-sm space-y-5">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">주유비 & 자동차 연비 계산기</h3>
            <p className="text-[11px] text-slate-400">주행 거리, 연비, 유가에 따른 예상 유류비 및 동승자 N빵 정산</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="text-xs text-slate-500 dark:text-slate-400 block mb-1">이동 거리 (km)</label>
              <input
                type="number"
                value={fuelDistance || ''}
                onChange={(e) => setFuelDistance(Number(e.target.value) || 0)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-sm font-semibold text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="text-xs text-slate-500 dark:text-slate-400 block mb-1">차량 연비 (km/L)</label>
              <input
                type="number"
                step="0.1"
                value={fuelEfficiency || ''}
                onChange={(e) => setFuelEfficiency(Number(e.target.value) || 0)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-sm font-semibold text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="text-xs text-slate-500 dark:text-slate-400 block mb-1">유가 (원/L)</label>
              <input
                type="number"
                value={fuelPricePerLiter || ''}
                onChange={(e) => setFuelPricePerLiter(Number(e.target.value) || 0)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-sm font-semibold text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="text-xs text-slate-500 dark:text-slate-400 block mb-1">탑승 인원 (명)</label>
              <input
                type="number"
                min="1"
                value={fuelPassengers || ''}
                onChange={(e) => setFuelPassengers(Math.max(1, Number(e.target.value) || 1))}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-sm font-semibold text-slate-900 dark:text-white"
              />
            </div>
          </div>

          {/* Fuel Result Card */}
          <div className="bg-slate-50 dark:bg-slate-800/60 rounded-2xl p-5 border border-slate-100 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>필요 예상 연료량</span>
              <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                약 {fuelResult.totalFuel} L
              </span>
            </div>
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>1km당 주유비</span>
              <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                약 {fuelResult.costPerKm} 원 / km
              </span>
            </div>
            <div className="h-[1px] bg-slate-200 dark:bg-slate-700 my-1" />
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-slate-900 dark:text-white">총 예상 주유비</span>
              <span className="text-2xl font-mono font-bold text-blue-600 dark:text-blue-400 tabular-nums">
                {fuelResult.totalCost.toLocaleString()} 원
              </span>
            </div>
            {fuelPassengers > 1 && (
              <div className="p-2.5 bg-blue-50 dark:bg-blue-950/40 rounded-xl border border-blue-200 dark:border-blue-900/50 flex items-center justify-between text-xs">
                <span className="text-blue-800 dark:text-blue-300 font-medium">
                  {fuelPassengers}명 카풀 1인당 유류비
                </span>
                <span className="font-mono font-bold text-blue-700 dark:text-blue-300">
                  {fuelResult.perPerson.toLocaleString()} 원
                </span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
