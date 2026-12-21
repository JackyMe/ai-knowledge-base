/* Render the site's own wordmark and cover typography. Run when changing the brand. */
const path = require('node:path');
const fs = require('node:fs');
const { chromium } = require('playwright');
const root = path.resolve(__dirname, '..');
const covers = [
  ['zh', 'AI 知识库', '从第一次提问<br>到独立交付', '写作与调研　·　数据分析　·　设计与编程'],
  ['en', 'AI Knowledge Base', 'From your first prompt<br>to a working project', 'Research   /   Data   /   Design   /   Coding'],
  ['ja', 'AI ナレッジベース', '最初の質問から<br>プロジェクトの完成まで', '文章・調査　/　データ分析　/　設計・開発'],
  ['ko', 'AI 지식 베이스', '첫 질문부터<br>프로젝트 완성까지', '글쓰기와 조사　/　데이터 분석　/　디자인과 개발']
];
(async () => {
  const browser=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE});
  try {
    const page=await browser.newPage({viewport:{width:1200,height:630},deviceScaleFactor:1});
    const markup=fs.readFileSync(path.join(root,'index.html'),'utf8');
    const mark=markup.match(/<span class="mark"[^>]*>(<svg.*?<\/svg>)/s)[1];
    for(const [lang,title,headline,sections] of covers) {
      await page.setContent(`<!doctype html><html lang="${lang}"><style>
        *{box-sizing:border-box}body{margin:0;font-family:-apple-system,system-ui,sans-serif;background:#0e3933;color:#fbfcf7;padding:72px 86px;line-height:1.2}
        header{display:flex;align-items:center;gap:18px;font-size:34px;font-weight:680;letter-spacing:-.02em}
        header svg {width:59px;height:59px;color:#196356}
        h1{font-size:${lang==='zh'?86:lang==='ja'?61:68}px;letter-spacing:-.04em;line-height:1.24;margin:72px 0 40px}
        p{font-size:27px;color:#badacc;margin:0}
        aside{position:absolute;right:77px;top:148px;width:285px;height:316px;transform:rotate(-9deg)}
        i {position:absolute;inset:0;background:#235d50;border:2px solid #4c887c;border-radius:22px;transform:rotate(-12deg)}
        i+i{background:#37836e;transform:rotate(-5deg)}
        main{position:absolute;inset:0;padding:44px 34px;background:#f4f5ea;border-radius:22px;color:#165043;transform:rotate(4deg)}
        main b{font-size:66px;line-height:1;margin-bottom:27px;display:block;letter-spacing:-.06em}
        hr{height:11px;background:#cbddd0;margin:16px 0;border:0;border-radius:6px}
        hr:last-child{width:62%}
        main svg{position:absolute;right:-49px;bottom:-30px}
      </style><body><header>${mark}${title}</header><h1>${headline}</h1><p>${sections}</p>
      <aside><i></i><i></i><main><b>AI</b><hr><hr><hr><hr><svg width="117" height="127" viewBox="0 0 50 54"><path d="M4 3 46 21 31 26 44 45 34 51 22 32 11 45Z" fill="#ffca7a" stroke="#0e3933" stroke-width="3" stroke-linejoin="round"/></svg></main></aside></body></html>`);
      await page.evaluate(()=>document.fonts.ready);
      await page.screenshot({path:path.join(root,'assets/img/social-preview-'+lang+'.png')});
    }
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
