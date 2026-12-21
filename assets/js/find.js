/* Shared, local search. Search aliases describe a lesson, never a whole product.
   Product names scope results. Unknown identifiers remain literal. */
(() => {
  'use strict';
  const terminology = {
    'skydive':'skydive skydrive skydiving 语音控制 语音操控 语音功能 语音编程 麦克风 语音对话 语音 语音助手 中文语音 控制电脑 控制鼠标 voice dictation 音声操作 音声 음성',
    'dots':'dot dots yourdot 个人助手 跟踪发版 持续跟进 你的点',
    'automation':'persistent 持续工作 长任务 自动化 /goal',
    'first-task':'做网页 生成网页 建网站 写网站 阅读清单 第一份作品 打开网页',
    'community-practice':'最佳实践 最佳用法 高手经验 社区技巧 大神 工作流 攻略 best practices',
    'official-practice':'官方建议 官方实践 官方方法',
    'project-rules':'项目规则 项目说明',
    'config-auth':'配置文件 配置路径 配置位置 配置入门 设置文件',
    'config-debug':'配置不生效 覆盖顺序 配置冲突 排查配置',
    'account-switch':'换账号 切换账号 换号 切换账户 登录其他账号 工作账号 switch account sign in ログイン アカウント 전환 계정',
    'third-party-models':'第三方模型 国内模型 外部模型 切换模型 换模型 deepseek kimi openrouter qwen 千问 minimax glm 供应商',
    'design-workflow':'figma 设计稿 设计转代码',
    'pencil-workflow':'pencil pen.dev',
    'troubleshooting':'登录失败 登不上 登录不了 启动不了 打不开 报错 故障',
    'remote-work':'手机 移动端 手机控制 远程连接 配对 ios android ssh worktree',
    'model-cost':'模型成本 额度 费用 模型选择 用量',
    'profiles':'read-only 只读审阅',
    'context':'上下文 继续对话 继续上次 恢复会话',
    'whats-new':'更新 最新 版本 升级 新功能 新版本 changelog',
    'setup':'安装 找不到命令 命令找不到 command not found',
    'extensions':'子代理 并行 两个助手 多个助手 同时干活 mcp',
    'codex-guide#project-rules':'agents.md',
    'claude-code-guide#project-rules':'claude.md',
    'claude-code-guide#commands':'语音 听写 /voice quick write',
    'codex-guide#skydive':'/voice 实时对话 听写 f8 电脑控制',
    'codex-guide#bug-workflow':'误删 同名书 删除错 删错书 bug',
    'claude-code-guide#bug-workflow':'误删 同名书 删除错 删错书 bug',
    'claude-code-guide#existing-code-lab':'旧项目 折扣',
    'field-guide#roles':'分工 人机协作',
    'field-guide#spec':'需求说明 验收要求 范围 addy osmani',
    'field-guide#grade':'评分 评测 跑分 榜单 基准 hamel husain',
    'field-guide#handoff':'交接 断点续做 中断',
    'field-guide#reuse':'美团 重构',
    'ai-leverage-guide#map':'会议纪要 会议记录 整理会议纪要 会议总结 行动清单 零基础 新手 入门 开始学 新人 人工智能',
    'ai-leverage-guide#writing':'写周报 周报模板 写通知 通知公告 会议通知',
    'prompt-context-engineering#templates':'提示词模板 prompt模板 提示词 prompt 怎么提问',
    'prompt-context-engineering#multimodal':'文件输入 1000行 1001行 读表格 漏行',
    'workshop#clean':'清洗表格 数据清洗 表格去重 数据去重 重复行 报名人数 统计 excel csv',
    'workshop#metrics':'到场率 百分比 加权平均 平均数 平均',
    'workshop#charts':'数据可视化 画图表 柱状图 画图',
    'workshop#feedback':'用户反馈 评论归类 用户访谈 反馈分类',
    'workshop#email':'写邮件 询价 邮件模板',
    'workshop#slides':'做报告 汇报材料 幻灯片 演示文稿 ppt 演示稿',
    'workshop#sources':'核实事实 假信息 瞎编 幻觉 胡编 核对来源 事实核查 查资料',
    'workshop#study':'复习 复习计划 错题本 备考',
    'workshop#decision':'比较方案 方案对比 比价 报价 选择方案',
    'env-auth-clinic#overview':'登录报错 无法登录',
    'env-auth-clinic#diagnose':'找不到命令 命令找不到 command not found',
    'env-auth-clinic#claude-er':'claude 401 403 429',
    'env-auth-clinic#codex-er':'codex 401 403 429',
    'toolchain-changelog#method':'回退 回滚 升级失败',
    'toolchain-changelog#breaking':'更新 版本 升级 新功能',
    'google-ai-ecosystem#ch1-1':'gemini helium api',
    'google-ai-ecosystem#ch2-1':'notebooklm notebook 引用 核查',
    'gpt-image-guide#text-rendering':'海报文字 错别字 文字错 图片文字',
    'gpt-image-guide#scenarios':'画海报 海报 商品图',
    'ai-ui-design-collab#verify':'移动端 验收网站 窄屏',
    'ops-basics#intro':'打开网页 python 本地预览',
    'android-crash-anr#anr':'安卓 anr',
    'docker/12-logs-detective#':'启动失败 起不来 日志',
    'docker/10-lifecycle-cmds#':'端口映射',
    'pencil-docs-zh#design-to-code':'pencil 设计转代码'
  };
  const norm = value => String(value || '').normalize('NFKC').toLowerCase()
    .replace(/sky[\s-]?drive\b|sky dive\b/g,'skydive')
    .replace(/claude[\s-]*code\b/g,'claude').replace(/open[\s-]+router/g,'openrouter')
    .replace(/deep[\s-]+seek/g,'deepseek').replace(/帳號|帐号|账户/g,'账号')
    .replace(/[\s，。！？、,?!：:]+/gu,' ').trim();
  const aliases = new Map(Object.entries(terminology).map(([key,words])=>[key,norm(words)]));
  const dict = new Set([...aliases.values()].flatMap(words=>words.split(' ')).filter(s=>/[\u3400-\u9fff]/.test(s)));
  const pattern = new RegExp([...dict].sort((a,b)=>b.length-a.length).join('|'),'gu');
  const filler = /(?:请问|请帮我|帮我|我刚装了|我想|我要|我在|怎样|怎么(?:办)?|能不能|为什么|有没有|如何|什么是|一个|两个|上一?次的|一周|一个好的|好的|能否|直接|刚刚|已经|在哪里|在哪|哪里|放在|一起|去掉|试试|切到|改成|切成|切换到|交给|做成|更换|使用|可以|实际|开启|打开|[吗呢啊吧呀把和了的该让我想请在用要去])/gu;
  const products={codex:'codex-guide',claude:'claude-code-guide',docker:'docker/',gemini:'google-ai-ecosystem',google:'google-ai-ecosystem',grok:'grok-ecosystem-guide',pencil:'pencil-docs-zh'};
  const normalizedInput = text => norm(String(text).replace(/\bcluade\b/ig,'claude'));
  function parse(value, lang='zh') {
    const full=normalizedInput(value).slice(0,200);
    let text=full, words=[];
    if (lang==='zh') {
      text=text.replace(/配置文件(?:没有|没|不)生效/g,'配置不生效').replace(/命令(?:没找到|不存在)/g,'命令找不到')
        .replace(/画(?:一)?张/g,'画').replace(/重复的行/g,'重复行')
        .replace(/(两个|多个)助手/g,'子代理').replace(/(一起|同时)(?:干活|工作|执行|跑任务)/g,'并行');
      text=text.replace(pattern,term=>{words.push(term);return ' ';}).replace(filler,' ');
    }
    words.push(...text.match(/[a-z0-9_]+(?:[.\-_/][a-z0-9_]+)*|[\u3400-\u9fff]+|[\u3040-\u30ff\uac00-\ud7af]+|[^\s]+/giu)||[]);
    words=words.filter(x=>x!=='ai' && !/^(how|can|i|do|to|a|the|is|with|in|an|for|of|and)$/i.test(x));
    if(lang==='zh') words=words.filter(x=>!/^[\u3400-\u9fff]$/.test(x));
    const unique=[...new Set(words.length?words:[full])].slice(0,16);
    if(lang==='zh' && !words.length && /^(?:如何|怎么|怎样)?(?:用|使用)?ai(?:怎么用|如何使用|怎么使用)?[呀啊呢]?$/.test(full.replace(/ /g,'')))unique[0]='入门';
    const product=unique.find(term=>Object.hasOwn(products,term));
    return {full,words:unique,product,terms:[...new Set([full,...unique,'claude code'].filter(x=>x && (x!=='claude code'||unique.includes('claude'))))].sort((a,b)=>b.length-a.length)};
  }
  function prepare(item) {
    const slug=item.topic.href.replace(/^topics\//,'').replace(/(?:\.(en|ja|ko))?\.html$/,'');
    const tags=[aliases.get(slug+'#'+item.id),aliases.get(item.id),item.aliases].filter(Boolean);
    const extra=item.isTopic?norm(item.text):'';
    const name=norm(item.topic.title+' '+slug);
    return {...item,originalHeading:item.heading,slug,name,tags:norm(tags.join(' ')),title:norm(item.label),
            heading:norm(item.heading),extra,body:norm(item.raw)};
  }
  function rank(items, query) {
    const {full,words,product}=query;
    if(!full)return [];
    const found=[];
    for(const item of items) {
      const {title,name,heading,body,slug,tags,extra}=item;
      let score=0, matches=0, topical=0, direct=0, mustMiss=false,focus=0;
      const scoped=product && slug.startsWith(products[product]);
      for(const term of words) {
        const exact=title.includes(term), sub=heading.includes(term);
        const tagged=tags.includes(term), mentioned=body.includes(term),subject=name.includes(term);
        const isProduct=Object.hasOwn(products,term);
        const link=mentioned||exact||tagged||sub||subject||extra.includes(term);
        if(!link){
          if(/^[\w./-]+$/.test(term)||isProduct)mustMiss=true;
          continue;
        }
        matches++;
        if(!isProduct && (exact||sub||tagged||mentioned)) topical++;
        if(!isProduct && (exact||sub||tagged)) focus++;
        if (!isProduct && (sub||mentioned))direct++;
        if (isProduct && scoped) score+=28;
        score+=tagged?96:exact?76:sub?66:subject?38:mentioned?14:5;
        if(tagged&&exact)score+=28;
        if(!isProduct && sub)score+=heading.startsWith(term)?54:24;
        if(!isProduct && mentioned)score+=body.startsWith(term)?23:6;
      }
      const precise = full.length>=2 && (title.includes(full)||heading.includes(full)||body.includes(full));
      if(!precise&&(mustMiss || !matches || matches<Math.ceil(words.length*.64)))continue;
      if(product && words.some(t=>!Object.hasOwn(products,t)) && !topical && !precise)continue;
      if(precise)score+=title===full?180:title.includes(full)?105:heading.includes(full)?70:27;
      if(words.length===1 && product && item.isTopic && scoped) score+=240;
      if(scoped)score+=24;
      if(!item.isTopic && item.target && item.target!==item.id && !direct && !heading.includes(full))continue;
      if(item.target===item.id && item.raw)score+=12;
      // The introductory page contains a full course map and repeats other chapter titles.
      if(item.id==='learning-paths' && !focus)score-=55;
      if(!focus && matches<words.length && !precise)continue;
      if(item.isTopic && /^https?:/.test(item.topic.href))score-=18;
      found.push({...item,score});
    }
    return found.sort((a,b)=>b.score-a.score);
  }
  window.LibrarySearch={parse,prepare,rank};
})();
