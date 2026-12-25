// 4대보험 근로자 부담 요율(%). 새해 요율이 확정되면 연도 한 줄을 추가하세요.
// 오늘 날짜의 연도에 맞는 요율을 쓰고, 없으면 가장 가까운 연도를 씁니다.
export interface InsuranceRates {
  year: number;
  pension: number; // 국민연금
  pensionCap: number; // 국민연금 기준소득월액 상한 (매년 7월 조정)
  health: number; // 건강보험
  care: number; // 장기요양: 건강보험료 대비
  employment: number; // 고용보험
}

const RATES: InsuranceRates[] = [
  { year: 2026, pension: 4.75, pensionCap: 6590000, health: 3.595, care: 13.14, employment: 0.9 },
  // 고용보험 1.0% 인상안은 2026-12-23 기준 공포 전. 공포되면 employment를 1.0으로 바꾸세요.
  { year: 2027, pension: 5, pensionCap: 6590000, health: 3.595, care: 13.9, employment: 0.9 },
];

export function getInsuranceRates(date = new Date()): InsuranceRates {
  const applicable = RATES.filter((r) => r.year <= date.getFullYear());
  return applicable[applicable.length - 1] ?? RATES[0];
}
