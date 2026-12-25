import { BookOpen, HelpCircle, ChevronRight, FileCheck } from 'lucide-react';

export function KnowledgeBaseSection() {
  return (
    <section
      aria-label="계산 공식 및 유용한 가이드"
      className="mt-12 pt-8 border-t border-slate-200 dark:border-slate-800 space-y-8 text-slate-800 dark:text-slate-200"
    >
      {/* Section Header */}
      <div>
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400 mb-1">
          <BookOpen className="w-4 h-4" />
          <span>전문 가이드 & 공식 안내 (Knowledge Base)</span>
        </div>
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          자주 찾는 일상 & 금융 계산 가이드
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          부가가치세법, 근로기준법, 법정 계량 단위 기준에 근거한 정확한 계산 공식과 해설입니다.
        </p>
      </div>

      {/* Guide Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {/* Card 1: VAT */}
        <article className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-blue-50 dark:bg-blue-950 flex items-center justify-center text-blue-600 font-bold text-xs">
              01
            </div>
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">
              부가세(VAT 10%) 공급가액 분리 산식
            </h3>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            세금계산서 발행 시 부가세 포함 금액에서 공급가액을 산출할 때는 <strong>합계금액 ÷ 1.1</strong>을 적용합니다.
          </p>
          <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl font-mono text-[11px] text-slate-700 dark:text-slate-300 space-y-1">
            <div>• 공급가액 = 합계금액 ÷ 1.1</div>
            <div>• 부가가치세 = 공급가액 × 10%</div>
            <div>• 예: 110,000원 ➔ 공급가 100,000원 + 세액 10,000원</div>
          </div>
        </article>

        {/* Card 2: Real Estate */}
        <article className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-emerald-50 dark:bg-emerald-950 flex items-center justify-center text-emerald-600 font-bold text-xs">
              02
            </div>
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">
              아파트 평수 ⇄ 제곱미터(㎡) 환산법
            </h3>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            1평은 정확히 <strong>3.305785㎡</strong>이며, 반대로 1㎡는 <strong>0.3025평</strong>입니다.
          </p>
          <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl font-mono text-[11px] text-slate-700 dark:text-slate-300 space-y-1">
            <div>• 평수 = 제곱미터(㎡) × 0.3025</div>
            <div>• 제곱미터 = 평수 × 3.305785</div>
            <div>• 국민평형: 전용 84㎡ = 실평수 약 25.4평 (공급 34평형)</div>
          </div>
        </article>

        {/* Card 3: Salary & Tax */}
        <article className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-purple-50 dark:bg-purple-950 flex items-center justify-center text-purple-600 font-bold text-xs">
              03
            </div>
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">
              2027년 4대 보험 근로자 부담 요율표
            </h3>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            급여 지급 시 원천징수되는 4대 사회보험료율과 세액 기준입니다.
          </p>
          <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl font-mono text-[11px] text-slate-700 dark:text-slate-300 space-y-1">
            <div>• 국민연금: 기준소득월액의 5.0%</div>
            <div>• 건강보험: 3.595%</div>
            <div>• 노인장기요양: 건강보험료의 13.90%</div>
            <div>• 고용보험: 0.9%</div>
            <div>• 식대 비과세 한도: 월 200,000원까지</div>
          </div>
        </article>

        {/* Card 4: Savings Interest */}
        <article className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-amber-50 dark:bg-amber-950 flex items-center justify-center text-amber-600 font-bold text-xs">
              04
            </div>
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">
              정기예금 vs 정기적금 이자 차이
            </h3>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            동일한 연 4% 금리라도 정기예금은 전체 금액에 연 4%가 붙지만, 적금은 매월 납입 시점별로 잔여 개월 수만큼 일할 계산되므로 실제 세전 이자는 절반 수준이 됩니다.
          </p>
          <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl font-mono text-[11px] text-slate-700 dark:text-slate-300 space-y-1">
            <div>• 이자소득세 원천징수: 15.4% (소득세 14% + 지방세 1.4%)</div>
            <div>• 세금우대: 9.5% / 비과세종합저축: 0%</div>
          </div>
        </article>

        {/* Card 5: Loan Repayment */}
        <article className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-rose-50 dark:bg-rose-950 flex items-center justify-center text-rose-600 font-bold text-xs">
              05
            </div>
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">
              대출 상환 방식(원리금균등 vs 원금균등)
            </h3>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            원리금균등상환은 매월 납입액이 일정해 가계 지출 관리가 용이하며, 원금균등상환은 초기 부담이 크지만 만기까지 발생하는 총 이자비용이 가장 적습니다.
          </p>
        </article>

        {/* Card 6: Gold & Korean Units */}
        <article className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-cyan-50 dark:bg-cyan-950 flex items-center justify-center text-cyan-600 font-bold text-xs">
              06
            </div>
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">
              금 1돈, 고기 1근 고유 단위 상식
            </h3>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            금·은 귀금속 1돈은 <strong>3.75g</strong>(1냥 = 10돈 = 37.5g)입니다. 육류 1근은 <strong>600g</strong>이지만 채소나 과일 1근은 전통적으로 <strong>375g</strong>으로 적용됩니다.
          </p>
        </article>
      </div>

      {/* 가이드 글 (public/guide) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white">읽어 두면 좋은 글</h3>
          <a href="/guide/" className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline">전체 보기</a>
        </div>
        <ul className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <li>
            <a href="/guide/apartment-area/" className="block bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 h-full hover:border-blue-400 transition-colors">
              <span className="block font-bold text-sm text-slate-900 dark:text-white">전용 84㎡인데 왜 34평일까: 아파트 면적 제대로 비교하는 법</span>
              <span className="block mt-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">전용면적·공급면적·계약면적의 차이와 평 환산법, 전용률과 평당가로 집을 비교할 때 주의할 점을 예시로 설명합니다.</span>
            </a>
          </li>
          <li>
            <a href="/guide/discount-calculation/" className="block bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 h-full hover:border-blue-400 transition-colors">
              <span className="block font-bold text-sm text-slate-900 dark:text-white">20% + 10% 할인은 30%가 아니다: 할인율 계산에서 자주 틀리는 것</span>
              <span className="block mt-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">중복 할인, 1+1 행사, 쿠폰 적용 순서, 할인 전 가격 거꾸로 구하기까지 쇼핑할 때 쓰는 할인 계산을 정리했습니다.</span>
            </a>
          </li>
          <li>
            <a href="/guide/counting-days/" className="block bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 h-full hover:border-blue-400 transition-colors">
              <span className="block font-bold text-sm text-slate-900 dark:text-white">100일은 언제일까: 첫날을 세는 계산과 세지 않는 계산</span>
              <span className="block mt-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">기념일, 디데이, 계약 만료일의 날짜 세는 법이 다른 이유와 하루 차이로 틀리지 않는 방법을 예시로 정리했습니다.</span>
            </a>
          </li>
        </ul>
      </div>

      {/* FAQ Section (Matches JSON-LD) */}
      <div className="bg-slate-100/60 dark:bg-slate-900/60 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 space-y-4">
        <div className="flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-white">
          <HelpCircle className="w-4 h-4 text-blue-600" />
          <span>자주 묻는 질문 (FAQ)</span>
        </div>

        <div className="space-y-3 text-xs">
          <details className="group bg-white dark:bg-slate-800 rounded-2xl p-4 border border-slate-200/60 dark:border-slate-700 cursor-pointer">
            <summary className="font-semibold text-slate-900 dark:text-white flex items-center justify-between list-none">
              <span>Q. 부가세 포함 가격에서 공급가액을 나눌 때 1.1로 나누는 이유가 무엇인가요?</span>
              <ChevronRight className="w-4 h-4 text-slate-400 group-open:rotate-90 transition-transform" />
            </summary>
            <p className="mt-2 text-slate-600 dark:text-slate-300 leading-relaxed pt-2 border-t border-slate-100 dark:border-slate-700">
              부가세율이 10%일 때, 합계금액은 공급가액(100%) + 부가세(10%) = 110%(=1.1배)가 됩니다. 따라서 합계금액을 1.1로 나누면 원본인 공급가액이 산출됩니다. (예: 110,000원 ÷ 1.1 = 100,000원)
            </p>
          </details>

          <details className="group bg-white dark:bg-slate-800 rounded-2xl p-4 border border-slate-200/60 dark:border-slate-700 cursor-pointer">
            <summary className="font-semibold text-slate-900 dark:text-white flex items-center justify-between list-none">
              <span>Q. 아파트의 &apos;전용면적&apos;과 &apos;공급면적&apos;의 차이는 무엇인가요?</span>
              <ChevronRight className="w-4 h-4 text-slate-400 group-open:rotate-90 transition-transform" />
            </summary>
            <p className="mt-2 text-slate-600 dark:text-slate-300 leading-relaxed pt-2 border-t border-slate-100 dark:border-slate-700">
              전용면적은 현관문 안쪽의 실제 가족이 생활하는 방, 거실, 주방, 욕실의 순수 면적(실평수)입니다. 반면 공급면적(분양면적)은 전용면적에 복도, 계단, 엘리베이터 등 주거공용면적을 합한 면적으로, 통상 &apos;34평형 아파트&apos;라고 부를 때는 공급면적을 의미합니다.
            </p>
          </details>

          <details className="group bg-white dark:bg-slate-800 rounded-2xl p-4 border border-slate-200/60 dark:border-slate-700 cursor-pointer">
            <summary className="font-semibold text-slate-900 dark:text-white flex items-center justify-between list-none">
              <span>Q. 계산 기록은 서버에 저장되나요? 개인정보 유출 위험은 없나요?</span>
              <ChevronRight className="w-4 h-4 text-slate-400 group-open:rotate-90 transition-transform" />
            </summary>
            <p className="mt-2 text-slate-600 dark:text-slate-300 leading-relaxed pt-2 border-t border-slate-100 dark:border-slate-700">
              본 서비스는 개인정보 보호를 최우선으로 하며 일체의 회원가입을 요구하지 않습니다. 사용자가 입력한 모든 계산 수식과 결과는 오직 이용자 본인의 컴퓨터/스마트폰 브라우저 로컬 저장소(LocalStorage)에만 안전하게 보관됩니다.
            </p>
          </details>
        </div>
      </div>
    </section>
  );
}
