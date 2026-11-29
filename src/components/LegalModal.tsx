import { useState } from 'react';
import { X, ShieldCheck, FileText, AlertCircle, Mail } from 'lucide-react';

export type LegalTab = 'privacy' | 'terms' | 'disclaimer' | 'contact';

interface LegalModalProps {
  isOpen: boolean;
  initialTab?: LegalTab;
  onClose: () => void;
}

export function LegalModal({ isOpen, initialTab = 'privacy', onClose }: LegalModalProps) {
  const [activeTab, setActiveTab] = useState<LegalTab>(initialTab);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-4 max-h-[85vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 shrink-0">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">이용 정책 및 법적 고지</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switch */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl shrink-0">
          <button
            onClick={() => setActiveTab('privacy')}
            className={`flex-1 py-1.5 text-xs font-medium rounded-lg transition-colors flex items-center justify-center gap-1.5 ${
              activeTab === 'privacy'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs font-bold'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            개인정보처리방침
          </button>
          <button
            onClick={() => setActiveTab('terms')}
            className={`flex-1 py-1.5 text-xs font-medium rounded-lg transition-colors flex items-center justify-center gap-1.5 ${
              activeTab === 'terms'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs font-bold'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            이용약관
          </button>
          <button
            onClick={() => setActiveTab('disclaimer')}
            className={`flex-1 py-1.5 text-xs font-medium rounded-lg transition-colors flex items-center justify-center gap-1.5 ${
              activeTab === 'disclaimer'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs font-bold'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <AlertCircle className="w-3.5 h-3.5" />
            면책조항
          </button>
          <button
            onClick={() => setActiveTab('contact')}
            className={`flex-1 py-1.5 text-xs font-medium rounded-lg transition-colors flex items-center justify-center gap-1.5 ${
              activeTab === 'contact'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs font-bold'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <Mail className="w-3.5 h-3.5" />
            문의하기
          </button>
        </div>

        {/* Content body */}
        <div className="flex-1 overflow-y-auto text-xs text-slate-600 dark:text-slate-300 space-y-4 pr-1 leading-relaxed">
          {activeTab === 'privacy' && (
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">개인정보처리방침 (Privacy Policy)</h3>
              <p>
                본 스마트 멀티 계산기(이하 &apos;서비스&apos;)는 이용자의 개인정보를 매우 중요하게 생각하며,
                「개인정보 보호법」 및 Google AdSense 프로그램 정책을 준수합니다.
              </p>

              <h4 className="font-semibold text-slate-800 dark:text-slate-200">1. 수집하는 개인정보 항목</h4>
              <p>
                본 서비스는 회원의 별도 회원가입 없이 모든 계산 기능을 무료로 이용할 수 있습니다. 계산기록 및 사용자 설정(테마, 사운드 등)은 이용자의 웹 브라우저 로컬 저장소(LocalStorage)에만 저장되며, 외부 서버로 전송되지 않습니다.
              </p>

              <h4 className="font-semibold text-slate-800 dark:text-slate-200">2. 쿠키(Cookie) 및 웹 비콘의 사용 안내 (Google AdSense 준수)</h4>
              <p>
                - 본 서비스는 제3자 광고 사업자(Google LLC)를 통하여 사용자가 본 사이트 및 다른 웹사이트를 방문한 기록을 바탕으로 관련성 높은 광고를 게재할 수 있습니다.<br />
                - Google은 쿠키를 사용하여 사용자의 이전 웹사이트 방문 기록에 따라 광고를 게재합니다.<br />
                - 사용자는 Google 광고 설정(https://adssettings.google.com)을 방문하여 맞춤설정 광고를 사용 중지할 수 있습니다.
              </p>

              <h4 className="font-semibold text-slate-800 dark:text-slate-200">3. 로그 데이터 및 보안</h4>
              <p>
                서비스의 안정적인 운영과 트래픽 분석을 위해 IP 주소, 브라우저 유형, 접속 일시 등의 표준 웹 서버 로그가 자동 수집될 수 있으며, 이는 서비스 개선 외의 다른 목적으로 사용되지 않습니다.
              </p>
            </div>
          )}

          {activeTab === 'terms' && (
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">서비스 이용약관 (Terms of Service)</h3>
              <p>
                본 약관은 스마트 멀티 계산기 웹사이트가 제공하는 모든 계산 및 편의 서비스의 이용 조건 및 절차에 관한 사항을 규정합니다.
              </p>
              <h4 className="font-semibold text-slate-800 dark:text-slate-200">1. 서비스의 제공 및 변경</h4>
              <p>
                본 서비스는 일반 계산, 공학용 계산, 부가세 역산, 연봉 실수령액, 부동산 평수 환산 등 다양한 연산 도구를 웹 브라우저를 통해 무상으로 제공합니다. 서비스의 내용 및 기능은 사용성 개선을 위해 사전 고지 없이 업데이트될 수 있습니다.
              </p>
              <h4 className="font-semibold text-slate-800 dark:text-slate-200">2. 저작권 및 이용자의 의무</h4>
              <p>
                본 웹사이트에 게재된 UI 구성, 텍스트 가이드, 알고리즘 소스코드의 저작권은 서비스 운영자에게 있습니다. 이용자는 서비스를 불법적인 목적으로 역컴파일하거나 크롤링하여 무단 배포할 수 없습니다.
              </p>
            </div>
          )}

          {activeTab === 'disclaimer' && (
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">면책조항 (Disclaimer)</h3>
              <div className="p-3 bg-amber-50 dark:bg-amber-950/40 rounded-xl border border-amber-200 dark:border-amber-900/40 text-amber-900 dark:text-amber-200">
                <strong>주의사항:</strong> 본 서비스에서 산출되는 모든 계산 결과(부가세, 연봉 실수령액, 4대보험 공제액, 대출이자, 평수 환산 등)는 일반적인 산식 및 기준 요율에 따른 <strong>참고용 추정치</strong>입니다.
              </div>
              <p>
                실제 세액, 사회보험료 및 금융 대출 상환액은 개별 납세자의 소득 조건, 특례 감면, 비과세 항목, 금융기관의 약정 조건 등에 따라 실제 고지서와 차이가 발생할 수 있습니다.
              </p>
              <p>
                본 사이트에서 제공된 계산 결과를 기반으로 행해진 법적, 금융적, 세무적 거래나 의사결정에 대해 운영자는 어떠한 법적 책임도 부담하지 않습니다. 중요한 세무 및 금융 결정 시에는 반드시 공인회계사, 세무사 또는 해당 금융기관 전문가와 상담하시기 바랍니다.
              </p>
            </div>
          )}

          {activeTab === 'contact' && (
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">운영자 정보 및 문의하기 (Contact Us)</h3>
              <p>
                스마트 멀티 계산기에 관한 문의, 기능 개선 제안, 계산 오류 제보 또는 비즈니스 제휴 문의는 아래 연락처로 언제든 편하게 접수해 주시기 바랍니다.
              </p>
              <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-800 dark:text-slate-200 w-20">서비스명:</span>
                  <span>스마트 멀티 계산기</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-800 dark:text-slate-200 w-20">운영 목적:</span>
                  <span>일반 대중 및 전문가를 위한 무료 웹 연산 유틸리티 제공</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-800 dark:text-slate-200 w-20">문의 이메일:</span>
                  <a
                    href="mailto:contact@smartcalculator.app"
                    className="text-blue-600 dark:text-blue-400 underline font-mono"
                  >
                    contact@smartcalculator.app
                  </a>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-800 dark:text-slate-200 w-20">응답 시간:</span>
                  <span>영업일 기준 24~48시간 이내 회신</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 shrink-0">
          <button
            onClick={onClose}
            className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 font-medium text-xs rounded-xl transition-colors"
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
}
