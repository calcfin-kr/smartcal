// 근로소득세 월 추정액. 한줄셈(hanjulsem.kr) calc.js의 salary()와 같은 방식입니다.
// 근로소득공제 → 인적공제·연금보험료공제 → 누진세율 → 근로소득세액공제 순으로 연 세액을 구해 12로 나눕니다.

// [과세표준 상한, 세율, 누진공제] (소득세법 제55조)
const BRACKETS: [number, number, number][] = [
  [14_000_000, 0.06, 0],
  [50_000_000, 0.15, 1_260_000],
  [88_000_000, 0.24, 5_760_000],
  [150_000_000, 0.35, 15_440_000],
  [300_000_000, 0.38, 19_940_000],
  [500_000_000, 0.4, 25_940_000],
  [1_000_000_000, 0.42, 35_940_000],
  [Infinity, 0.45, 65_940_000],
];

// 근로소득공제 (소득세법 제47조, 한도 2,000만원)
function earnedIncomeDeduction(pay: number): number {
  let d: number;
  if (pay <= 5_000_000) d = pay * 0.7;
  else if (pay <= 15_000_000) d = 3_500_000 + (pay - 5_000_000) * 0.4;
  else if (pay <= 45_000_000) d = 7_500_000 + (pay - 15_000_000) * 0.15;
  else if (pay <= 100_000_000) d = 12_000_000 + (pay - 45_000_000) * 0.05;
  else d = 14_750_000 + (pay - 100_000_000) * 0.02;
  return Math.min(d, 20_000_000);
}

// 근로소득세액공제 한도 (소득세법 제59조)
function taxCreditLimit(pay: number): number {
  if (pay <= 33_000_000) return 740_000;
  if (pay <= 70_000_000) return Math.max(740_000 - (pay - 33_000_000) * 0.008, 660_000);
  if (pay <= 120_000_000) return Math.max(660_000 - (pay - 70_000_000) * 0.5, 500_000);
  return Math.max(500_000 - (pay - 120_000_000) * 0.5, 200_000);
}

export interface IncomeTaxInput {
  annualTaxablePay: number; // 비과세를 뺀 연 급여
  dependents: number; // 본인 포함 부양가족 수
  annualPension: number; // 국민연금 본인 부담 연액
  annualOtherInsurance: number; // 건강·장기요양·고용보험 본인 부담 연액
}

export function monthlyIncomeTax(input: IncomeTaxInput): number {
  const { annualTaxablePay: pay, dependents, annualPension, annualOtherInsurance } = input;
  const base = pay - earnedIncomeDeduction(pay) - 1_500_000 * Math.max(dependents, 1) - annualPension;

  const annualTax = (extraDeduction: number, standardCredit: number) => {
    const taxable = Math.max(base - extraDeduction, 0);
    const [, rate, offset] = BRACKETS.find(([limit]) => taxable <= limit)!;
    const tax = taxable * rate - offset;
    const credit = tax <= 1_300_000 ? tax * 0.55 : 715_000 + (tax - 1_300_000) * 0.3;
    return Math.max(tax - Math.min(credit, taxCreditLimit(pay)) - standardCredit, 0);
  };

  // 건강·고용보험료 소득공제와 표준세액공제(13만원)는 중복 불가: 세금이 적은 쪽 적용
  const tax = Math.min(annualTax(annualOtherInsurance, 0), annualTax(0, 130_000));
  return Math.floor(tax / 12 / 10) * 10;
}
