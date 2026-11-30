// 네이버 서치어드바이저 소유확인 파일.
// Cloudflare 정적 파일은 .html 주소를 확장자 없는 주소로 리다이렉트하므로,
// 이 경로만 Worker가 직접 200으로 응답합니다. 삭제하면 소유확인이 풀립니다.
const NAVER_FILE = "naverd935834fd46b80d523ab547c6e14b561.html";

export default {
  fetch(request, env) {
    if (new URL(request.url).pathname === "/" + NAVER_FILE) {
      return new Response("naver-site-verification: " + NAVER_FILE, {
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }
    return env.ASSETS.fetch(request);
  },
};
