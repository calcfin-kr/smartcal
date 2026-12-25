import { useState, useMemo } from 'react';
import {
  Copy,
  Receipt,
  Percent,
  Users,
  Landmark,
  PiggyBank,
  Briefcase,
  Wallet,
  Check,
} from 'lucide-react';
import { soundEngine } from '../utils/audioFeedback';
import { getInsuranceRates } from '../utils/insuranceRates';

const INSURANCE = getInsuranceRates();

type FinanceTab = 'vat' | 'discount' | 'dutch' | 'salary' | 'savings' | 'loan' | 'severance';

export function FinanceCalculator() {
  const [activeTab, setActiveTab] = useState<FinanceTab>('vat');

  // Copy toast state
  const [copyToast, setCopyToast] = useState<string | null>(null);

  const showCopyNotice = (msg: string) => {
    soundEngine.playClick('toggle');
    setCopyToast(msg);
    setTimeout(() => setCopyToast(null), 2200);
  };

  // 1. VAT State
  const [vatMode, setVatMode] = useState<'exclusive' | 'inclusive'>('exclusive');
  const [vatAmount, setVatAmount] = useState<number>(100000);

  // 2. Discount State
  const [originalPrice, setOriginalPrice] = useState<number>(50000);
  const [discountPercent, setDiscountPercent] = useState<number>(20);
  const [extraDiscountPercent, setExtraDiscountPercent] = useState<number>(0);

  // 3. Dutch Pay State
  const [dutchTotal, setDutchTotal] = useState<number>(68000);
  const [dutchPeople, setDutchPeople] = useState<number>(3);
  const [dutchRoundUnit, setDutchRoundUnit] = useState<number>(100);
  const [dutchRoundType, setDutchRoundType] = useState<'round' | 'ceil' | 'floor'>('ceil');

  // 4. Salary State (연봉/월급)
  const [salaryInputMode, setSalaryInputMode] = useState<'annual' | 'monthly'>('annual');
  const [salaryAmount, setSalaryAmount] = useState<number>(45000000); // 연봉 4,500만원 기본
  const [taxFreeMeal, setTaxFreeMeal] = useState<number>(200000); // 비과세 식대 월 20만원
  const [dependents, setDependents] = useState<number>(1); // 본인 포함 부양가족 수

  // 5. Savings / Deposit State (예적금)
  const [savingsType, setSavingsType] = useState<'deposit' | 'savings'>('savings'); // deposit: 정기예금, savings: 정기적금
  const [savingsAmount, setSavingsAmount] = useState<number>(500000); // 적금 월 50만원 or 예금 목돈 1,000만원
  const [savingsInterestRate, setSavingsInterestRate] = useState<number>(3.8); // 연 3.8%
  const [savingsPeriodMonths, setSavingsPeriodMonths] = useState<number>(12); // 12개월
  const [taxationType, setTaxationType] = useState<'normal' | 'preferential' | 'free'>('normal'); // 15.4%, 9.5%, 0%

  // 6. Loan State
  const [loanPrincipal, setLoanPrincipal] = useState<number>(100000000); // 1억원
  const [loanInterestRate, setLoanInterestRate] = useState<number>(4.2); // 연 4.2%
  const [loanPeriodMonths, setLoanPeriodMonths] = useState<number>(24); // 24개월
  const [loanType, setLoanType] = useState<'equal_pi' | 'equal_p' | 'bullet'>('equal_pi');

  // 7. Severance State (퇴직금)
  const [severanceMonthlyPay, setSeveranceMonthlyPay] = useState<number>(3500000);
  const [severanceAnnualBonus, setSeveranceAnnualBonus] = useState<number>(3000000);
  const [severanceYears, setSeveranceYears] = useState<number>(3);
  const [severanceMonths, setSeveranceMonths] = useState<number>(6);

  // VAT calculations
  const vatResult = useMemo(() => {
    if (vatMode === 'exclusive') {
      const supply = vatAmount;
      const vat = Math.round(supply * 0.1);
      const total = supply + vat;
      return { supply, vat, total };
    } else {
      const total = vatAmount;
      const supply = Math.round(total / 1.1);
      const vat = total - supply;
      return { supply, vat, total };
    }
  }, [vatMode, vatAmount]);

  // Discount calculations
  const discountResult = useMemo(() => {
    const p1 = originalPrice * (1 - discountPercent / 100);
    const finalPrice = Math.round(p1 * (1 - extraDiscountPercent / 100));
    const savedAmount = originalPrice - finalPrice;
    const effectivePercent = originalPrice > 0 ? ((savedAmount / originalPrice) * 100).toFixed(1) : '0';
    return { finalPrice, savedAmount, effectivePercent };
  }, [originalPrice, discountPercent, extraDiscountPercent]);

  // Dutch Pay calculations
  const dutchResult = useMemo(() => {
    if (dutchPeople <= 0) return { perPerson: 0, totalCollected: 0, remainder: 0 };
    const rawPerPerson = dutchTotal / dutchPeople;
    let roundedPerPerson = rawPerPerson;

    if (dutchRoundUnit > 1) {
      if (dutchRoundType === 'ceil') {
        roundedPerPerson = Math.ceil(rawPerPerson / dutchRoundUnit) * dutchRoundUnit;
      } else if (dutchRoundType === 'floor') {
        roundedPerPerson = Math.floor(rawPerPerson / dutchRoundUnit) * dutchRoundUnit;
      } else {
        roundedPerPerson = Math.round(rawPerPerson / dutchRoundUnit) * dutchRoundUnit;
      }
    } else {
      roundedPerPerson = Math.round(rawPerPerson);
    }

    const totalCollected = roundedPerPerson * dutchPeople;
    const remainder = totalCollected - dutchTotal;

    return { perPerson: roundedPerPerson, totalCollected, remainder };
  }, [dutchTotal, dutchPeople, dutchRoundUnit, dutchRoundType]);

  // Salary calculations (4대보험 & 근로소득세 실수령액)
  const salaryResult = useMemo(() => {
    const monthlyGross = salaryInputMode === 'annual' ? Math.round(salaryAmount / 12) : salaryAmount;
    const taxablePay = Math.max(0, monthlyGross - taxFreeMeal);

    // 4대보험료는 비과세 식대를 뺀 과세 급여 기준
    // 1. 국민연금 (기준소득월액 상한 적용)
    const pensionBase = Math.min(taxablePay, INSURANCE.pensionCap);
    const nationalPension = Math.round((pensionBase * INSURANCE.pension) / 100);

    // 2. 건강보험
    const healthInsurance = Math.round((taxablePay * INSURANCE.health) / 100);

    // 3. 장기요양보험 (건강보험료 대비 비율)
    const careInsurance = Math.round((healthInsurance * INSURANCE.care) / 100);

    // 4. 고용보험
    const employmentInsurance = Math.round((taxablePay * INSURANCE.employment) / 100);

    // 5. 근로소득세 (간이세액표 기반 근사 계산)
    let incomeTax = 0;
    if (taxablePay > 1060000) {
      const taxableAnnual = taxablePay * 12;
      let calculatedAnnualTax = 0;
      if (taxableAnnual <= 14000000) {
        calculatedAnnualTax = taxableAnnual * 0.06;
      } else if (taxableAnnual <= 50000000) {
        calculatedAnnualTax = 840000 + (taxableAnnual - 14000000) * 0.15;
      } else if (taxableAnnual <= 88000000) {
        calculatedAnnualTax = 6240000 + (taxableAnnual - 50000000) * 0.24;
      } else {
        calculatedAnnualTax = 15360000 + (taxableAnnual - 88000000) * 0.35;
      }
      // 근로소득공제 및 기본공제 감면 반영
      incomeTax = Math.max(0, Math.round((calculatedAnnualTax / 12) * 0.45));
      if (dependents > 1) {
        incomeTax = Math.max(0, Math.round(incomeTax * (1 - (dependents - 1) * 0.08)));
      }
    }

    // 6. 지방소득세 (소득세의 10%)
    const localIncomeTax = Math.floor(incomeTax * 0.1 / 10) * 10;

    // 총 공제액
    const totalDeductions =
      nationalPension +
      healthInsurance +
      careInsurance +
      employmentInsurance +
      incomeTax +
      localIncomeTax;

    // 최종 실수령액
    const netSalary = Math.max(0, monthlyGross - totalDeductions);

    return {
      monthlyGross,
      nationalPension,
      healthInsurance,
      careInsurance,
      employmentInsurance,
      incomeTax,
      localIncomeTax,
      totalDeductions,
      netSalary,
    };
  }, [salaryInputMode, salaryAmount, taxFreeMeal, dependents]);

  // Savings / Deposit calculations
  const savingsResult = useMemo(() => {
    const rate = savingsInterestRate / 100;
    const months = savingsPeriodMonths;

    let totalPrincipal = 0;
    let preTaxInterest = 0;

    if (savingsType === 'deposit') {
      // 정기예금: 원금 * 연이율 * (개월수/12)
      totalPrincipal = savingsAmount;
      preTaxInterest = Math.round(savingsAmount * rate * (months / 12));
    } else {
      // 정기적금: 매월 납입, 단리 계산: 월납입액 * 이율 * (n*(n+1)/(2*12))
      totalPrincipal = savingsAmount * months;
      preTaxInterest = Math.round(savingsAmount * rate * ((months * (months + 1)) / (2 * 12)));
    }

    // 과세율
    let taxRate = 0.154; // 일반과세 15.4%
    if (taxationType === 'preferential') taxRate = 0.095;
    else if (taxationType === 'free') taxRate = 0;

    const taxAmount = Math.floor(preTaxInterest * taxRate);
    const postTaxInterest = preTaxInterest - taxAmount;
    const finalAmount = totalPrincipal + postTaxInterest;

    return {
      totalPrincipal,
      preTaxInterest,
      taxAmount,
      postTaxInterest,
      finalAmount,
    };
  }, [savingsType, savingsAmount, savingsInterestRate, savingsPeriodMonths, taxationType]);

  // Loan calculations
  const loanResult = useMemo(() => {
    const r = loanInterestRate / 100 / 12;
    const n = loanPeriodMonths;
    const P = loanPrincipal;

    if (P <= 0 || n <= 0) return { firstMonthPayment: 0, totalInterest: 0, totalPayment: 0 };

    if (loanType === 'equal_pi') {
      if (r === 0) {
        const monthly = P / n;
        return { firstMonthPayment: Math.round(monthly), totalInterest: 0, totalPayment: P };
      }
      const monthlyPayment = (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
      const totalPayment = monthlyPayment * n;
      const totalInterest = totalPayment - P;
      return {
        firstMonthPayment: Math.round(monthlyPayment),
        totalInterest: Math.round(totalInterest),
        totalPayment: Math.round(totalPayment),
      };
    } else if (loanType === 'equal_p') {
      const monthlyPrincipal = P / n;
      const firstMonthInterest = P * r;
      const firstMonthPayment = monthlyPrincipal + firstMonthInterest;

      let totalInterest = 0;
      for (let i = 0; i < n; i++) {
        const remaining = P - monthlyPrincipal * i;
        totalInterest += remaining * r;
      }
      return {
        firstMonthPayment: Math.round(firstMonthPayment),
        totalInterest: Math.round(totalInterest),
        totalPayment: Math.round(P + totalInterest),
      };
    } else {
      const monthlyInterest = P * r;
      const totalInterest = monthlyInterest * n;
      return {
        firstMonthPayment: Math.round(monthlyInterest),
        totalInterest: Math.round(totalInterest),
        totalPayment: Math.round(P + totalInterest),
      };
    }
  }, [loanPrincipal, loanInterestRate, loanPeriodMonths, loanType]);

  // Severance Pay calculations (퇴직금 = 1일 평균임금 * 30일 * 총 재직일수 / 365)
  const severanceResult = useMemo(() => {
    const totalDays = Math.round(severanceYears * 365 + (severanceMonths / 12) * 365);
    const threeMonthsPay = severanceMonthlyPay * 3;
    const annualBonusShare = severanceAnnualBonus * (3 / 12);
    const dailyAvgWage = Math.round((threeMonthsPay + annualBonusShare) / 91); // 약 91일 기준
    const severancePay = Math.round((dailyAvgWage * 30 * totalDays) / 365);

    return {
      totalDays,
      dailyAvgWage,
      severancePay,
    };
  }, [severanceMonthlyPay, severanceAnnualBonus, severanceYears, severanceMonths]);

  return (
    <div className="space-y-6">
      {/* Sub Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-none">
        {[
          { id: 'vat', label: '부가세 (VAT)', icon: Receipt },
          { id: 'discount', label: '할인율 / 세일', icon: Percent },
          { id: 'salary', label: '연봉/월급 실수령액', icon: Wallet },
          { id: 'savings', label: '예금 & 적금 이자', icon: PiggyBank },
          { id: 'dutch', label: '더치페이 (N빵)', icon: Users },
          { id: 'loan', label: '대출 상환 이자', icon: Landmark },
          { id: 'severance', label: '퇴직금 계산', icon: Briefcase },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => {
                soundEngine.playClick('toggle');
                setActiveTab(tab.id as FinanceTab);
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

      {/* Copy Toast */}
      {copyToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white dark:bg-white dark:text-slate-900 px-4 py-2.5 rounded-xl shadow-lg text-xs font-medium flex items-center gap-2 animate-bounce">
          <Check className="w-4 h-4 text-emerald-400" />
          <span>{copyToast}</span>
        </div>
      )}

      {/* 1. VAT CALCULATOR */}
      {activeTab === 'vat' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-sm space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">부가세 (VAT 10%) 계산기</h3>
            <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
              <button
                onClick={() => {
                  soundEngine.playClick('toggle');
                  setVatMode('exclusive');
                }}
                className={`px-3 py-1 text-xs font-medium rounded-lg transition-colors ${
                  vatMode === 'exclusive'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                공급가액 기준
              </button>
              <button
                onClick={() => {
                  soundEngine.playClick('toggle');
                  setVatMode('inclusive');
                }}
                className={`px-3 py-1 text-xs font-medium rounded-lg transition-colors ${
                  vatMode === 'inclusive'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                합계금액(포함가) 기준
              </button>
            </div>
          </div>

          <div>
            <label className="text-xs text-slate-500 dark:text-slate-400 block mb-1.5">
              {vatMode === 'exclusive' ? '공급가액 (원)' : '합계금액 (부가세 포함, 원)'}
            </label>
            <input
              type="number"
              value={vatAmount || ''}
              onChange={(e) => setVatAmount(Number(e.target.value) || 0)}
              className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-lg font-mono font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 tabular-nums"
              placeholder="0"
            />
            {/* Quick add */}
            <div className="flex items-center gap-2 mt-2">
              {[10000, 50000, 100000, 1000000].map((delta) => (
                <button
                  key={delta}
                  onClick={() => {
                    soundEngine.playClick('num');
                    setVatAmount((prev) => prev + delta);
                  }}
                  className="px-2.5 py-1 text-xs bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-md text-slate-600 dark:text-slate-300"
                >
                  +{delta >= 10000 ? `${delta / 10000}만` : delta}
                </button>
              ))}
              <button
                onClick={() => {
                  soundEngine.playClick('clear');
                  setVatAmount(0);
                }}
                className="px-2.5 py-1 text-xs bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 hover:bg-red-100 rounded-md ml-auto"
              >
                초기화
              </button>
            </div>
          </div>

          {/* Results Summary */}
          <div className="bg-slate-50 dark:bg-slate-800/60 rounded-2xl p-5 space-y-3 border border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-500 dark:text-slate-400">공급가액</span>
              <span className="font-mono font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
                {vatResult.supply.toLocaleString()} 원
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-500 dark:text-slate-400">부가세 (10%)</span>
              <span className="font-mono font-semibold text-blue-600 dark:text-blue-400 tabular-nums">
                + {vatResult.vat.toLocaleString()} 원
              </span>
            </div>
            <div className="h-[1px] bg-slate-200 dark:bg-slate-700 my-1" />
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-slate-900 dark:text-white">합계 금액</span>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                  {vatResult.total.toLocaleString()} 원
                </span>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(String(vatResult.total));
                    showCopyNotice('합계 금액이 복사되었습니다');
                  }}
                  className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded"
                  title="복사"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. DISCOUNT CALCULATOR */}
      {activeTab === 'discount' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-sm space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">할인율 & 세일 계산기</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-slate-500 dark:text-slate-400 block mb-1.5">정상 가격 (원)</label>
              <input
                type="number"
                value={originalPrice || ''}
                onChange={(e) => setOriginalPrice(Number(e.target.value) || 0)}
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-base font-semibold text-slate-900 dark:text-white tabular-nums"
                placeholder="50000"
              />
            </div>
            <div>
              <label className="text-xs text-slate-500 dark:text-slate-400 block mb-1.5">할인율 (%)</label>
              <input
                type="number"
                min="0"
                max="100"
                value={discountPercent || ''}
                onChange={(e) => setDiscountPercent(Number(e.target.value) || 0)}
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-base font-semibold text-slate-900 dark:text-white tabular-nums"
                placeholder="20"
              />
            </div>
          </div>

          {/* Quick Discount Presets */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs text-slate-400">자주 쓰는 할인율:</span>
            {[10, 15, 20, 30, 40, 50].map((rate) => (
              <button
                key={rate}
                onClick={() => {
                  soundEngine.playClick('num');
                  setDiscountPercent(rate);
                }}
                className={`px-2.5 py-1 text-xs rounded-md font-medium transition-colors ${
                  discountPercent === rate
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
                }`}
              >
                {rate}%
              </button>
            ))}
          </div>

          <div>
            <label className="text-xs text-slate-500 dark:text-slate-400 block mb-1.5">
              추가 쿠폰 할인 (선택 사항, %)
            </label>
            <input
              type="number"
              min="0"
              max="100"
              value={extraDiscountPercent || ''}
              onChange={(e) => setExtraDiscountPercent(Number(e.target.value) || 0)}
              className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-sm text-slate-900 dark:text-white tabular-nums"
              placeholder="0 (예: 5% 추가 할인)"
            />
          </div>

          {/* Result */}
          <div className="bg-slate-50 dark:bg-slate-800/60 rounded-2xl p-5 space-y-3 border border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-500 dark:text-slate-400">할인 금액 (절약)</span>
              <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
                - {discountResult.savedAmount.toLocaleString()} 원 ({discountResult.effectivePercent}%)
              </span>
            </div>
            <div className="h-[1px] bg-slate-200 dark:bg-slate-700 my-1" />
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-slate-900 dark:text-white">최종 결제 금액</span>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                  {discountResult.finalPrice.toLocaleString()} 원
                </span>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(String(discountResult.finalPrice));
                    showCopyNotice('최종 결제 금액이 복사되었습니다');
                  }}
                  className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. SALARY CALCULATOR (연봉/월급 실수령액) */}
      {activeTab === 'salary' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-sm space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">연봉 & 월급 실수령액 계산기</h3>
              <p className="text-[11px] text-slate-400">4대 보험(국민연금·건강·장기요양·고용) 및 근로소득세 공제</p>
            </div>
            <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
              <button
                onClick={() => {
                  soundEngine.playClick('toggle');
                  setSalaryInputMode('annual');
                  setSalaryAmount(45000000);
                }}
                className={`px-3 py-1 text-xs font-medium rounded-lg transition-colors ${
                  salaryInputMode === 'annual'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500'
                }`}
              >
                연봉 기준
              </button>
              <button
                onClick={() => {
                  soundEngine.playClick('toggle');
                  setSalaryInputMode('monthly');
                  setSalaryAmount(3500000);
                }}
                className={`px-3 py-1 text-xs font-medium rounded-lg transition-colors ${
                  salaryInputMode === 'monthly'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500'
                }`}
              >
                월급 기준
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-xs text-slate-500 dark:text-slate-400 block mb-1">
                {salaryInputMode === 'annual' ? '세전 연봉 (원)' : '세전 기본 월급 (원)'}
              </label>
              <input
                type="number"
                value={salaryAmount || ''}
                onChange={(e) => setSalaryAmount(Number(e.target.value) || 0)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-base font-semibold text-slate-900 dark:text-white tabular-nums"
              />
            </div>
            <div>
              <label className="text-xs text-slate-500 dark:text-slate-400 block mb-1">
                비과세 식대 (원, 기본 20만원)
              </label>
              <input
                type="number"
                value={taxFreeMeal || ''}
                onChange={(e) => setTaxFreeMeal(Number(e.target.value) || 0)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-sm font-semibold text-slate-900 dark:text-white tabular-nums"
              />
            </div>
            <div>
              <label className="text-xs text-slate-500 dark:text-slate-400 block mb-1">부양가족 수 (본인 포함)</label>
              <select
                value={dependents}
                onChange={(e) => {
                  soundEngine.playClick('toggle');
                  setDependents(Number(e.target.value));
                }}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium text-slate-900 dark:text-white"
              >
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <option key={n} value={n}>
                    {n}인 가구
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Quick presets for annual salary */}
          {salaryInputMode === 'annual' && (
            <div className="flex items-center gap-1.5 flex-wrap text-xs text-slate-500">
              <span>연봉 바로가기:</span>
              {[3000, 3600, 4200, 5000, 6000, 8000, 10000].map((sal) => (
                <button
                  key={sal}
                  onClick={() => {
                    soundEngine.playClick('num');
                    setSalaryAmount(sal * 10000);
                  }}
                  className={`px-2 py-0.5 rounded-lg border text-xs font-mono ${
                    salaryAmount === sal * 10000
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/40 text-blue-600 font-bold'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {sal >= 10000 ? `${sal / 10000}억` : `${sal}만`}
                </button>
              ))}
            </div>
          )}

          {/* Net Salary Main Highlight */}
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-2xl p-5 shadow-sm space-y-1">
            <span className="text-xs text-blue-100 font-medium">예상 월 실수령액 (세후 수령액)</span>
            <div className="flex items-center justify-between">
              <span className="text-3xl sm:text-4xl font-mono font-bold tabular-nums">
                {salaryResult.netSalary.toLocaleString()} 원
              </span>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(String(salaryResult.netSalary));
                  showCopyNotice('예상 월 실수령액이 복사되었습니다');
                }}
                className="p-2 bg-white/10 hover:bg-white/20 rounded-xl transition-colors"
                title="복사"
              >
                <Copy className="w-4 h-4 text-white" />
              </button>
            </div>
            <p className="text-[11px] text-blue-100/80 pt-1">
              월 세전 {salaryResult.monthlyGross.toLocaleString()}원 중 총 공제액{' '}
              {salaryResult.totalDeductions.toLocaleString()}원
            </p>
          </div>

          {/* Deduction Breakdown Table */}
          <div className="bg-slate-50 dark:bg-slate-800/60 rounded-2xl p-4 border border-slate-100 dark:border-slate-800 space-y-2">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-2">
              월 공제 항목별 세부 내역 ({INSURANCE.year}년 4대보험 요율)
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
              <div className="p-2.5 bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700">
                <span className="text-slate-400 block text-[11px]">국민연금 ({INSURANCE.pension}%)</span>
                <span className="font-mono font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
                  {salaryResult.nationalPension.toLocaleString()} 원
                </span>
              </div>
              <div className="p-2.5 bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700">
                <span className="text-slate-400 block text-[11px]">건강보험 ({INSURANCE.health}%)</span>
                <span className="font-mono font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
                  {salaryResult.healthInsurance.toLocaleString()} 원
                </span>
              </div>
              <div className="p-2.5 bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700">
                <span className="text-slate-400 block text-[11px]">장기요양보험 (건보료의 {INSURANCE.care.toFixed(2)}%)</span>
                <span className="font-mono font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
                  {salaryResult.careInsurance.toLocaleString()} 원
                </span>
              </div>
              <div className="p-2.5 bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700">
                <span className="text-slate-400 block text-[11px]">고용보험 ({INSURANCE.employment}%)</span>
                <span className="font-mono font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
                  {salaryResult.employmentInsurance.toLocaleString()} 원
                </span>
              </div>
              <div className="p-2.5 bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700">
                <span className="text-slate-400 block text-[11px]">근로소득세 (국세)</span>
                <span className="font-mono font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
                  {salaryResult.incomeTax.toLocaleString()} 원
                </span>
              </div>
              <div className="p-2.5 bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700">
                <span className="text-slate-400 block text-[11px]">지방소득세 (10%)</span>
                <span className="font-mono font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
                  {salaryResult.localIncomeTax.toLocaleString()} 원
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4. SAVINGS & DEPOSIT CALCULATOR */}
      {activeTab === 'savings' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-sm space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">예금 & 적금 만기 수령액 계산기</h3>
            <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
              <button
                onClick={() => {
                  soundEngine.playClick('toggle');
                  setSavingsType('savings');
                  setSavingsAmount(500000);
                }}
                className={`px-3 py-1 text-xs font-medium rounded-lg transition-colors ${
                  savingsType === 'savings'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs font-bold'
                    : 'text-slate-500'
                }`}
              >
                정기적금 (매월 불입)
              </button>
              <button
                onClick={() => {
                  soundEngine.playClick('toggle');
                  setSavingsType('deposit');
                  setSavingsAmount(10000000);
                }}
                className={`px-3 py-1 text-xs font-medium rounded-lg transition-colors ${
                  savingsType === 'deposit'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs font-bold'
                    : 'text-slate-500'
                }`}
              >
                정기예금 (목돈 예치)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-xs text-slate-500 dark:text-slate-400 block mb-1">
                {savingsType === 'savings' ? '매월 납입액 (원)' : '예치할 목돈 원금 (원)'}
              </label>
              <input
                type="number"
                value={savingsAmount || ''}
                onChange={(e) => setSavingsAmount(Number(e.target.value) || 0)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-sm font-semibold text-slate-900 dark:text-white tabular-nums"
              />
            </div>
            <div>
              <label className="text-xs text-slate-500 dark:text-slate-400 block mb-1">연 이자율 (%)</label>
              <input
                type="number"
                step="0.1"
                value={savingsInterestRate || ''}
                onChange={(e) => setSavingsInterestRate(Number(e.target.value) || 0)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-sm font-semibold text-slate-900 dark:text-white tabular-nums"
              />
            </div>
            <div>
              <label className="text-xs text-slate-500 dark:text-slate-400 block mb-1">가입 기간 (개월)</label>
              <input
                type="number"
                value={savingsPeriodMonths || ''}
                onChange={(e) => setSavingsPeriodMonths(Number(e.target.value) || 1)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-sm font-semibold text-slate-900 dark:text-white tabular-nums"
              />
            </div>
          </div>

          {/* Taxation options */}
          <div>
            <label className="text-xs text-slate-500 dark:text-slate-400 block mb-1.5">과세 구분</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'normal', name: '일반과세 (15.4%)', desc: '이자소득세 14% + 지방세 1.4%' },
                { id: 'preferential', name: '세금우대 (9.5%)', desc: '조합원/농특세 우대' },
                { id: 'free', name: '비과세 (0%)', desc: '청년/비과세종합저축 등' },
              ].map((tax) => (
                <button
                  key={tax.id}
                  onClick={() => {
                    soundEngine.playClick('toggle');
                    setTaxationType(tax.id as 'normal' | 'preferential' | 'free');
                  }}
                  className={`p-2.5 rounded-xl text-left border transition-colors ${
                    taxationType === tax.id
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/40 text-blue-900 dark:text-blue-200'
                      : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div className="text-xs font-semibold">{tax.name}</div>
                  <div className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">{tax.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Result Card */}
          <div className="bg-slate-50 dark:bg-slate-800/60 rounded-2xl p-5 border border-slate-100 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-500 dark:text-slate-400">원금 합계</span>
              <span className="font-mono font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
                {savingsResult.totalPrincipal.toLocaleString()} 원
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-500 dark:text-slate-400">세전 이자</span>
              <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
                + {savingsResult.preTaxInterest.toLocaleString()} 원
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-500 dark:text-slate-400">이자 과세 공제</span>
              <span className="font-mono font-medium text-red-500 tabular-nums">
                - {savingsResult.taxAmount.toLocaleString()} 원
              </span>
            </div>
            <div className="h-[1px] bg-slate-200 dark:bg-slate-700 my-1" />
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-slate-900 dark:text-white">만기 최종 수령액</span>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-mono font-bold text-blue-600 dark:text-blue-400 tabular-nums">
                  {savingsResult.finalAmount.toLocaleString()} 원
                </span>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(String(savingsResult.finalAmount));
                    showCopyNotice('만기 최종 수령액이 복사되었습니다');
                  }}
                  className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 5. DUTCH PAY CALCULATOR */}
      {activeTab === 'dutch' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-sm space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">더치페이 & N빵 계산기</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-slate-500 dark:text-slate-400 block mb-1.5">총 결제 금액 (원)</label>
              <input
                type="number"
                value={dutchTotal || ''}
                onChange={(e) => setDutchTotal(Number(e.target.value) || 0)}
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-base font-semibold text-slate-900 dark:text-white tabular-nums"
                placeholder="68000"
              />
            </div>
            <div>
              <label className="text-xs text-slate-500 dark:text-slate-400 block mb-1.5">참여 인원 (명)</label>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    soundEngine.playClick('num');
                    setDutchPeople((p) => Math.max(1, p - 1));
                  }}
                  className="px-3 py-2 bg-slate-100 dark:bg-slate-800 rounded-lg font-bold"
                >
                  -
                </button>
                <input
                  type="number"
                  min="1"
                  value={dutchPeople || ''}
                  onChange={(e) => setDutchPeople(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full px-3 py-2.5 text-center bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-base font-semibold text-slate-900 dark:text-white tabular-nums"
                />
                <button
                  onClick={() => {
                    soundEngine.playClick('num');
                    setDutchPeople((p) => p + 1);
                  }}
                  className="px-3 py-2 bg-slate-100 dark:bg-slate-800 rounded-lg font-bold"
                >
                  +
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-slate-500 dark:text-slate-400 block mb-1.5">절사 단위 (원)</label>
              <select
                value={dutchRoundUnit}
                onChange={(e) => {
                  soundEngine.playClick('toggle');
                  setDutchRoundUnit(Number(e.target.value));
                }}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-800 dark:text-slate-200"
              >
                <option value={1}>1원 단위 (정확히 나누기)</option>
                <option value={10}>10원 단위</option>
                <option value={100}>100원 단위 (추천)</option>
                <option value={1000}>1,000원 단위</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-slate-500 dark:text-slate-400 block mb-1.5">절사 방식</label>
              <div className="grid grid-cols-3 gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
                {(['ceil', 'round', 'floor'] as const).map((type) => (
                  <button
                    key={type}
                    onClick={() => {
                      soundEngine.playClick('toggle');
                      setDutchRoundType(type);
                    }}
                    className={`py-1.5 text-xs font-medium rounded-lg capitalize transition-colors ${
                      dutchRoundType === type
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-500'
                    }`}
                  >
                    {type === 'ceil' ? '올림' : type === 'floor' ? '버림' : '반올림'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Dutch Results */}
          <div className="bg-slate-50 dark:bg-slate-800/60 rounded-2xl p-5 space-y-3 border border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-slate-900 dark:text-white">1인당 보낼 금액</span>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-mono font-bold text-blue-600 dark:text-blue-400 tabular-nums">
                  {dutchResult.perPerson.toLocaleString()} 원
                </span>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(String(dutchResult.perPerson));
                    showCopyNotice('1인당 금액이 복사되었습니다');
                  }}
                  className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>총 징수액 ({dutchPeople}명)</span>
              <span className="font-mono tabular-nums">{dutchResult.totalCollected.toLocaleString()} 원</span>
            </div>
            {dutchResult.remainder !== 0 && (
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>차액 ({dutchResult.remainder > 0 ? '남는 금액' : '부족한 금액'})</span>
                <span
                  className={`font-mono tabular-nums ${
                    dutchResult.remainder > 0 ? 'text-emerald-600' : 'text-red-500'
                  }`}
                >
                  {dutchResult.remainder > 0 ? `+${dutchResult.remainder.toLocaleString()}` : `${dutchResult.remainder.toLocaleString()}`} 원
                </span>
              </div>
            )}

            {/* Kakao-style share copy */}
            <div className="pt-2 border-t border-slate-200 dark:border-slate-700">
              <button
                onClick={() => {
                  const msg = `[정산 알림]\n총 금액: ${dutchTotal.toLocaleString()}원\n인원: ${dutchPeople}명\n👉 1인당: ${dutchResult.perPerson.toLocaleString()}원씩 보내주세요!`;
                  navigator.clipboard.writeText(msg);
                  showCopyNotice('카카오톡 정산 메시지가 복사되었습니다');
                }}
                className="w-full py-2 bg-amber-400 hover:bg-amber-500 text-slate-950 font-medium text-xs rounded-xl transition-colors flex items-center justify-center gap-2"
              >
                <Copy className="w-3.5 h-3.5" />
                카톡 정산 메시지 문구 복사하기
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 6. LOAN CALCULATOR */}
      {activeTab === 'loan' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-sm space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">대출 이자 및 월 납입금 계산기</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-xs text-slate-500 dark:text-slate-400 block mb-1">대출 원금 (원)</label>
              <input
                type="number"
                value={loanPrincipal || ''}
                onChange={(e) => setLoanPrincipal(Number(e.target.value) || 0)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-sm font-semibold text-slate-900 dark:text-white tabular-nums"
                placeholder="100000000"
              />
            </div>
            <div>
              <label className="text-xs text-slate-500 dark:text-slate-400 block mb-1">연 이자율 (%)</label>
              <input
                type="number"
                step="0.01"
                value={loanInterestRate || ''}
                onChange={(e) => setLoanInterestRate(Number(e.target.value) || 0)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-sm font-semibold text-slate-900 dark:text-white tabular-nums"
                placeholder="4.2"
              />
            </div>
            <div>
              <label className="text-xs text-slate-500 dark:text-slate-400 block mb-1">대출 기간 (개월)</label>
              <input
                type="number"
                value={loanPeriodMonths || ''}
                onChange={(e) => setLoanPeriodMonths(Number(e.target.value) || 1)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-sm font-semibold text-slate-900 dark:text-white tabular-nums"
                placeholder="24"
              />
            </div>
          </div>

          <div>
            <label className="text-xs text-slate-500 dark:text-slate-400 block mb-1.5">상환 방식</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'equal_pi', name: '원리금균등상환', desc: '매월 원금+이자 균등' },
                { id: 'equal_p', name: '원금균등상환', desc: '매월 원금 균등, 이자 감소' },
                { id: 'bullet', name: '만기일시상환', desc: '매월 이자만, 만기 원금' },
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => {
                    soundEngine.playClick('toggle');
                    setLoanType(t.id as 'equal_pi' | 'equal_p' | 'bullet');
                  }}
                  className={`p-2.5 rounded-xl text-left border transition-colors ${
                    loanType === t.id
                      ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/40 text-blue-900 dark:text-blue-200'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div className="text-xs font-semibold">{t.name}</div>
                  <div className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5 leading-tight">{t.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Loan Results */}
          <div className="bg-slate-50 dark:bg-slate-800/60 rounded-2xl p-5 space-y-3 border border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-slate-900 dark:text-white">첫 달 예상 납입금</span>
              <div className="flex items-center gap-2">
                <span className="text-xl font-mono font-bold text-blue-600 dark:text-blue-400 tabular-nums">
                  {loanResult.firstMonthPayment.toLocaleString()} 원
                </span>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(String(loanResult.firstMonthPayment));
                    showCopyNotice('첫 달 납입금이 복사되었습니다');
                  }}
                  className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>총 대출 이자</span>
              <span className="font-mono font-medium text-red-600 dark:text-red-400 tabular-nums">
                + {loanResult.totalInterest.toLocaleString()} 원
              </span>
            </div>
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>총 상환 금액 (원금 + 총이자)</span>
              <span className="font-mono font-medium text-slate-800 dark:text-slate-200 tabular-nums">
                {loanResult.totalPayment.toLocaleString()} 원
              </span>
            </div>
          </div>
        </div>
      )}

      {/* 7. SEVERANCE CALCULATOR (퇴직금) */}
      {activeTab === 'severance' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-sm space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">퇴직금 간이 계산기</h3>
              <p className="text-[11px] text-slate-400">근로기준법 기준: 1일 평균임금 × 30일 × (총 재직일수 / 365)</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-500 dark:text-slate-400 block mb-1">
                퇴직 전 3개월 월 기본급여 (원)
              </label>
              <input
                type="number"
                value={severanceMonthlyPay || ''}
                onChange={(e) => setSeveranceMonthlyPay(Number(e.target.value) || 0)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-sm font-semibold text-slate-900 dark:text-white tabular-nums"
              />
            </div>
            <div>
              <label className="text-xs text-slate-500 dark:text-slate-400 block mb-1">
                연간 상여금 총액 (원, 없으면 0)
              </label>
              <input
                type="number"
                value={severanceAnnualBonus || ''}
                onChange={(e) => setSeveranceAnnualBonus(Number(e.target.value) || 0)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-sm font-semibold text-slate-900 dark:text-white tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-500 dark:text-slate-400 block mb-1">근속 연수 (년)</label>
              <input
                type="number"
                min="0"
                value={severanceYears}
                onChange={(e) => setSeveranceYears(Math.max(0, Number(e.target.value) || 0))}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-sm font-semibold text-slate-900 dark:text-white tabular-nums"
              />
            </div>
            <div>
              <label className="text-xs text-slate-500 dark:text-slate-400 block mb-1">추가 개월 (월)</label>
              <input
                type="number"
                min="0"
                max="11"
                value={severanceMonths}
                onChange={(e) => setSeveranceMonths(Math.max(0, Number(e.target.value) || 0))}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-sm font-semibold text-slate-900 dark:text-white tabular-nums"
              />
            </div>
          </div>

          {/* Severance Result */}
          <div className="bg-slate-50 dark:bg-slate-800/60 rounded-2xl p-5 border border-slate-100 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>총 재직일수</span>
              <span className="font-mono tabular-nums">{severanceResult.totalDays} 일</span>
            </div>
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>1일 평균임금</span>
              <span className="font-mono tabular-nums">{severanceResult.dailyAvgWage.toLocaleString()} 원</span>
            </div>
            <div className="h-[1px] bg-slate-200 dark:bg-slate-700 my-1" />
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-slate-900 dark:text-white">예상 세전 퇴직금</span>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-mono font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                  {severanceResult.severancePay.toLocaleString()} 원
                </span>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(String(severanceResult.severancePay));
                    showCopyNotice('예상 퇴직금이 복사되었습니다');
                  }}
                  className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
