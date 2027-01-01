import type { Page } from '../pages';

export function PageArticle({ page }: { page: Page }) {
  const Article = page.article;
  if (!Article) return null;
  return (
    <article className="mt-10 pt-8 border-t border-slate-200 dark:border-slate-800 max-w-3xl space-y-4 text-sm leading-relaxed text-slate-700 dark:text-slate-300 break-keep">
      <Article />
      <h2 className="text-lg font-bold text-slate-900 dark:text-white pt-3">자주 묻는 질문</h2>
      {page.faq?.map((f) => (
        <div key={f.q}>
          <h3 className="font-semibold text-slate-900 dark:text-white">{f.q}</h3>
          <p>{f.a}</p>
        </div>
      ))}
      {page.guides && (
        <>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white pt-3">더 읽어 보기</h2>
          <ul className="list-disc pl-5">
            {page.guides.map((g) => (
              <li key={g.href}><a href={g.href} className="text-blue-600 dark:text-blue-400 hover:underline">{g.label}</a></li>
            ))}
          </ul>
        </>
      )}
      <p className="text-xs text-slate-500 dark:text-slate-400">
        계산 결과는 참고용입니다. 잘못된 내용을 발견하면 <a href="/contact/" className="underline">문의 페이지</a>로 알려 주세요.
      </p>
    </article>
  );
}
