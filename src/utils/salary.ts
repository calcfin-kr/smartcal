import { getInsuranceRates, type InsuranceRates } from './insuranceRates';
import { monthlyIncomeTax } from './incomeTax';

export interface SalaryInput {
  mode: 'annual' | 'monthly';
  amount: number; // mode에 따라 연봉 또는 월급
  taxFree: number; // 월 비과세액
  dependents: number; // 본인 포함 부양가족 수
}

// 월 실수령액 추정. 계산기 화면과 안내 표가 같은 식을 씁니다.
export function calcSalary({ mode, amount, taxFree, dependents }: SalaryInput, rates: InsuranceRates = getInsuranceRates()) {
  const monthlyGross = mode === 'annual' ? Math.round(amount / 12) : amount;
  // 4대보험료는 비과세 식대를 뺀 과세 급여 기준
  const taxablePay = Math.max(0, monthlyGross - taxFree);

  const pensionBase = Math.min(taxablePay, rates.pensionCap);
  const nationalPension = Math.round((pensionBase * rates.pension) / 100);
  const healthInsurance = Math.round((taxablePay * rates.health) / 100);
  const careInsurance = Math.round((healthInsurance * rates.care) / 100);
  const employmentInsurance = Math.round((taxablePay * rates.employment) / 100);

  // 근로소득세 (연 세액을 구해 12로 나눈 추정치)
  const incomeTax = monthlyIncomeTax({
    annualTaxablePay: mode === 'annual' ? Math.max(0, amount - taxFree * 12) : taxablePay * 12,
    dependents,
    annualPension: nationalPension * 12,
    annualOtherInsurance: (healthInsurance + careInsurance + employmentInsurance) * 12,
  });
  const localIncomeTax = Math.floor((incomeTax * 0.1) / 10) * 10;

  const totalDeductions =
    nationalPension + healthInsurance + careInsurance + employmentInsurance + incomeTax + localIncomeTax;

  return {
    monthlyGross,
    nationalPension,
    healthInsurance,
    careInsurance,
    employmentInsurance,
    incomeTax,
    localIncomeTax,
    totalDeductions,
    netSalary: Math.max(0, monthlyGross - totalDeductions),
  };
}
