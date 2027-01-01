import { useState, useEffect } from 'react';
import {
  Calculator as CalcIcon,
  ArrowLeftRight,
  Receipt,
  Keyboard,
  Moon,
  Sun,
  Volume2,
  VolumeX,
  Cpu,
  Calendar,
} from 'lucide-react';
import { StandardCalculator } from './components/StandardCalculator';
import { ProgrammerCalculator } from './components/ProgrammerCalculator';
import { DateCalculator } from './components/DateCalculator';
import { UnitConverter } from './components/UnitConverter';
import { FinanceCalculator } from './components/FinanceCalculator';
import { HistoryDrawer } from './components/HistoryDrawer';
import { KeyboardShortcutsModal } from './components/KeyboardShortcutsModal';
import { PageArticle } from './components/PageArticle';
import { KnowledgeBaseSection } from './components/KnowledgeBaseSection';
import { AdSenseSlot } from './components/AdSenseSlot';
import { HistoryItem } from './utils/calculatorEngine';
import { soundEngine } from './utils/audioFeedback';
import { HASH_PATHS, PAGES, pageByPath } from './pages';

const NAV_ICONS = { calc: CalcIcon, programmer: Cpu, date: Calendar, converter: ArrowLeftRight, finance: Receipt };

export default function App({ initialPath }: { initialPath: string }) {
  const [path, setPath] = useState<string>(() => pageByPath(initialPath).path);
  const page = pageByPath(path);
  const activeTab = page.tab;
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [shortcutsOpen, setShortcutsOpen] = useState<boolean>(false);
  const [externalInput, setExternalInput] = useState<string | null>(null);

  const navigate = (to: string) => {
    if (to === path) return;
    window.history.pushState(null, '', to);
    setPath(to);
    window.scrollTo(0, 0);
  };

  useEffect(() => {
    const sync = () => setPath(pageByPath(HASH_PATHS[window.location.hash.slice(1)] ?? window.location.pathname).path);
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);

  useEffect(() => {
    document.title = page.title;
  }, [page]);

  // History state with LocalStorage
  const [history, setHistory] = useState<HistoryItem[]>(() => {
    try {
      const saved = localStorage.getItem('calc_history');
      // 예전 버전이 저장한 예시 기록(demo-)은 뺍니다.
      if (saved) return (JSON.parse(saved) as HistoryItem[]).filter((item) => !item.id.startsWith('demo-'));
    } catch {
      // Fallback
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem('calc_history', JSON.stringify(history));
    } catch {
      // Silent fail
    }
  }, [history]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  // Load saved SEO & AdSense tags into DOM on mount
  useEffect(() => {
    try {
      const savedGsc = localStorage.getItem('gsc_verification_code');
      if (savedGsc) {
        const meta = document.getElementById('meta-gsc') as HTMLMetaElement | null;
        if (meta) meta.content = savedGsc;
      }
      const savedPub = localStorage.getItem('adsense_pub_id');
      if (savedPub) {
        const meta = document.getElementById('meta-adsense') as HTMLMetaElement | null;
        if (meta) meta.content = savedPub;
      }
    } catch {
      // Ignore
    }
  }, []);

  const toggleTheme = () => {
    soundEngine.playClick('toggle');
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const toggleSound = () => {
    const next = !soundEnabled;
    soundEngine.setEnabled(next);
    setSoundEnabled(next);
    if (next) soundEngine.playClick('toggle');
  };

  const handleSaveHistory = (item: Omit<HistoryItem, 'id' | 'timestamp'>) => {
    const newItem: HistoryItem = {
      ...item,
      id: `hist-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      timestamp: Date.now(),
    };
    setHistory((prev) => [newItem, ...prev.slice(0, 49)]);
  };

  const handleClearHistory = () => {
    setHistory([]);
  };

  const handleDeleteHistoryItem = (id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  };

  const handleUpdateNote = (id: string, note: string) => {
    setHistory((prev) =>
      prev.map((item) => (item.id === id ? { ...item, note } : item))
    );
  };

  const navLinks = (className: (active: boolean) => string, iconClass: string) =>
    PAGES.map((p) => {
      const Icon = NAV_ICONS[p.tab];
      const active = p.path === path;
      return (
        <a
          key={p.path}
          href={p.path}
          aria-current={active ? 'page' : undefined}
          onClick={(e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey) return;
            e.preventDefault();
            soundEngine.playClick('toggle');
            navigate(p.path);
          }}
          className={className(active)}
        >
          <Icon className={iconClass} />
          {p.navLabel}
        </a>
      );
    });

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col antialiased selection:bg-blue-500 selection:text-white transition-colors duration-200">
      {/* Universal Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-40 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-8 px-4 sm:px-6 h-16">
          {/* Zone 1: Single text element wordmark */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              soundEngine.playClick('toggle');
              navigate('/');
            }}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 hover:opacity-90 transition-opacity"
            title="스마트 멀티 계산기 홈으로 이동"
          >
            <div className="w-8 h-8 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-sm shadow-blue-500/20">
              <CalcIcon className="w-4 h-4" />
            </div>
            <span className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
              스마트 멀티 계산기
            </span>
          </a>

          {/* Zone 2: 4–5 clean single-line text links */}
          <nav aria-label="계산기 메뉴" className="hidden xl:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
            {navLinks(
              (active) =>
                `hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                  active ? 'text-blue-600 dark:text-blue-400 font-semibold' : ''
                }`,
              'w-4 h-4'
            )}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={toggleSound}
              aria-label={soundEnabled ? '효과음 끄기' : '효과음 켜기'}
              className="p-2 rounded-xl text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title={soundEnabled ? '효과음 켜짐' : '효과음 꺼짐'}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4 text-blue-600" /> : <VolumeX className="w-4 h-4" />}
            </button>
            <button
              onClick={toggleTheme}
              aria-label="화면 모드 전환"
              className="p-2 rounded-xl text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title={theme === 'dark' ? '라이트 모드로 전환' : '다크 모드로 전환'}
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Responsive Horizontal Navigation Bar (Tablet & Mobile) */}
      <div className="xl:hidden bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 py-2 flex items-center gap-1 overflow-x-auto scrollbar-none">
        {navLinks(
          (active) =>
            `flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors ${
              active
                ? 'bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 font-semibold'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100'
            }`,
          'w-3.5 h-3.5'
        )}
      </div>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Active Page View */}
          <div className="lg:col-span-7 xl:col-span-8 space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                  {page.h1}
                </h1>
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-1">
                  <span>
                    {page.subtitle}
                  </span>
                </div>
              </div>
            </div>

            {/* View Component */}
            {activeTab === 'calc' && (
              <StandardCalculator
                onSaveHistory={handleSaveHistory}
                soundEnabled={soundEnabled}
                onToggleSound={toggleSound}
                externalInput={externalInput}
                onExternalInputHandled={() => setExternalInput(null)}
              />
            )}

            {activeTab === 'programmer' && <ProgrammerCalculator />}

            {activeTab === 'date' && <DateCalculator />}

            {activeTab === 'converter' && <UnitConverter />}

            {activeTab === 'finance' && <FinanceCalculator tabs={page.financeTabs!} onNavigate={navigate} />}

            {/* AdSense In-Content Responsive Banner */}
            <AdSenseSlot format="horizontal" />
          </div>

          {/* Right Column: History & Quick Guide Panel */}
          <div className="lg:col-span-5 xl:col-span-4 space-y-6">
            <HistoryDrawer
              items={history}
              onSelectExpression={(expr) => {
                navigate('/');
                setExternalInput(expr);
              }}
              onSelectResult={(val) => {
                navigate('/');
                setExternalInput(val.replace(/,/g, ''));
              }}
              onClearHistory={handleClearHistory}
              onDeleteItem={handleDeleteHistoryItem}
              onUpdateNote={handleUpdateNote}
            />

            {/* AdSense Square Slot in Sidebar */}
            <AdSenseSlot format="rectangle" />

            {/* Quick Tips Box */}
            <div className="bg-slate-100/70 dark:bg-slate-900/50 border border-slate-200/60 dark:border-slate-800 rounded-3xl p-5 text-xs text-slate-600 dark:text-slate-400 space-y-2.5">
              <div className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                <CalcIcon className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                <span>계산기 스마트 기능 안내</span>
              </div>
              <ul className="space-y-1.5 list-disc list-inside text-slate-500 dark:text-slate-400">
                <li><strong className="text-slate-700 dark:text-slate-300">키보드 입력</strong>: 숫자 및 +, -, *, /, Enter, Backspace를 바로 누르세요.</li>
                <li><strong className="text-slate-700 dark:text-slate-300">계산 기록 재사용</strong>: 우측 히스토리의 수식이나 결과를 누르면 즉시 계산기에 반영됩니다.</li>
                <li><strong className="text-slate-700 dark:text-slate-300">프로그래머 계산</strong>: 2진수 비트를 직접 클릭해서 0과 1을 토글할 수 있습니다.</li>
                <li><strong className="text-slate-700 dark:text-slate-300">부동산 & 금융</strong>: 아파트 평당가 계산 및 4대보험 공제 후 실지급 월급을 확인하세요.</li>
              </ul>
            </div>
          </div>
        </div>

        {page.path === '/' ? <KnowledgeBaseSection /> : <PageArticle page={page} />}
      </main>

      {/* Semantic Footer with Google Search Console & AdSense Legal Links */}
      <footer className="border-t border-slate-200 dark:border-slate-800 py-8 bg-white/50 dark:bg-slate-900/50 text-xs text-slate-500 dark:text-slate-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-blue-600 flex items-center justify-center text-white text-[11px] font-bold">
                C
              </div>
              <span className="font-bold text-slate-900 dark:text-white">스마트 멀티 계산기</span>
              <span className="text-slate-400">· 빠르고 정확한 웹 연산 솔루션</span>
            </div>

            {/* Mandatory Legal & Policy Links for AdSense Approval */}
            <div className="flex items-center gap-3 flex-wrap">
              <a href="/guide/" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors font-medium">
                가이드
              </a>
              <span aria-hidden="true">·</span>
              <a href="/about/" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors font-medium">
                소개
              </a>
              <span aria-hidden="true">·</span>
              <a href="/contact/" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors font-medium">
                문의
              </a>
              <span aria-hidden="true">·</span>
              <a href="/privacy/" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors font-medium">
                개인정보처리방침
              </a>
              <span aria-hidden="true">·</span>
              <a href="/terms/" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors font-medium">
                이용약관
              </a>
              <span aria-hidden="true">·</span>
              <button
                onClick={() => setShortcutsOpen(true)}
                className="hover:text-slate-700 dark:hover:text-slate-300 transition-colors"
              >
                단축키
              </button>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 pt-4 border-t border-slate-200/60 dark:border-slate-800 text-[11px] text-slate-400">
            <p>
              © {new Date().getFullYear()} 스마트 멀티 계산기. All rights reserved. 본 웹사이트의 모든 계산 결과는 공인 세무/법률/금융 자문을 대체할 수 없으며 참고용으로 제공됩니다.
            </p>
            <div className="flex items-center gap-3">
              <a href="/robots.txt" target="_blank" className="hover:underline">robots.txt</a>
              <a href="/sitemap.xml" target="_blank" className="hover:underline">sitemap.xml</a>
              <a href="/ads.txt" target="_blank" className="hover:underline">ads.txt</a>
            </div>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <KeyboardShortcutsModal
        isOpen={shortcutsOpen}
        onClose={() => setShortcutsOpen(false)}
      />
    </div>
  );
}
