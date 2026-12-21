/* Shared, local search. Search aliases describe a lesson, never a whole product.
   Product names scope results. Unknown identifiers remain literal. */
(() => {
  'use strict';
  const terminology = {
    'skydive':'skydive skydrive skydiving 语音控制 语音操控 语音功能 语音编程 麦克风 语音对话 语音 语音助手 中文语音 控制电脑 控制鼠标 voice dictation 音声操作 音声 음성',
    'dots':'dot dots yourdot 个人助手 跟踪发版 持续跟进 你的点',
    'automation':'persistent 持续工作 长任务 自动化 /goal',
    'first-task':'做网页 生成网页 建网站 写网站 阅读清单 第一份作品 打开网页',
    'community-practice':'最佳实践 最佳方法 高效 经验技巧 最佳用法 高手经验 社区技巧 大神 工作流 攻略 best practices',
    'official-practice':'官方建议 官方实践 官方方法',
    'project-rules':'项目规则 项目说明 学习项目规则 不生效',
    'config-reference':'config.toml 字段速查 参数字典 配置字典 配置字段 字段查询 字段大全 配置清单',
    'codex-guide#config-field-345':'终端宽度 对话宽度 输入框宽度 对话框太宽 输入框太宽 终端太宽',
    'codex-guide#config-field-344':'折叠工具记录 折叠工具调用',
    'permissions':'权限 权限设置 沙箱设置 许可',
    'config-auth':'配置文件 配置路径 配置位置 设置文件 设置 配置 configuration settings 設定 설정',
    'config-debug':'配置不生效 覆盖顺序 配置冲突 排查配置',
    'account-switch':'换账号 切换账号 换号 切换账户 账号切换 change login switch account アカウント切り替え アカウント切替 切替 로그인 계정 전환 登录其他账号 工作账号 sign in ログイン アカウント',
    'third-party-models':'第三方模型 国内模型 外部模型 切换模型 模型切换 换模型 switch provider model モデル切り替え モデル変更 모델 바꾸기 모델 전환 deepseek kimi openrouter qwen 千问 minimax glm 供应商',
    'design-workflow':'figma 设计稿 设计转代码',
    'pencil-workflow':'pencil pen.dev',
    'troubleshooting':'登录失败 授权失败 认证失败 登不上 登录不了 启动不了 打不开 报错 故障',
    'remote-work':'手机 移动端 手机控制 远程连接 配对 ios android ssh worktree',
    'model-cost':'模型成本 额度 费用 模型选择 用量',
    'profiles':'read-only 只读审阅 --profile profile 配置切换',
    'learning-paths':'入门 新手 第一次用 使用指南 教程 从零开始 零基础 小白 beginner tutorial 使い方 사용법',
    'commands':'/status 命令大全 命令速查 斜杠命令',
    'claude-code-guide#skill-engineering':'skill skills 技能 制作技能 编写技能 自定义技能',
    'context':'上下文 继续对话 继续上次 恢复会话',
    'whats-new':'更新 最新 版本 升级 新功能 新版本 changelog',
    'setup':'安装 找不到命令 命令找不到 command not found',
    'extensions':'子代理 并行 两个助手 多个助手 同时干活 mcp /mcp',
    'codex-guide#third-party-models--part-16':'千问 百炼 qwen bailian',
    'codex-guide#dots--part-9':'停止跟进 取消任务 停止委派 暂停任务',
    'codex-guide#dots-memory':'删除记忆 清除记忆',
    'claude-code-guide#model-effort-trial':'推理强度 推理档位 effort /effort',
    'claude-code-guide#config-auth-start':'关掉提示 关闭提示 spinnertipsenabled',
    'claude-code-guide#memory-index':'记忆丢失 忘记规则 记忆失效 记忆不生效 忘了 自动记忆 memory.md',
    'codex-guide#extensions':'hooks hook skill skills 技能 钩子 重复触发 跑了两次',
    'codex-guide#project-rules':'agents.md',
    'codex-guide#third-party-models--part-1':'deepseek',
    'claude-code-guide#third-party-models--part-1':'deepseek',
    'claude-code-guide#project-rules':'claude.md',
    'claude-code-guide#config-auth':'settings.json settings.local.json',
    'claude-code-guide#commands':'语音 听写 /voice quick write',
    'claude-code-guide#voice-dictation':'/voice 语音 听写 语音输入',
    'claude-code-guide#quick-write':'quick write 快速写作',
    'codex-guide#skydive':'/voice 实时对话 听写 f8 电脑控制',
    'codex-guide#bug-workflow':'误删 同名书 删除错 删错书 bug',
    'claude-code-guide#bug-workflow':'误删 同名书 删除错 删错书 bug',
    'claude-code-guide#existing-code-lab':'旧项目 折扣',
    'field-guide#roles':'分工 人机协作',
    'field-guide#spec':'需求说明 验收要求 范围 addy osmani',
    'field-guide#grade':'评分 评测 跑分 榜单 基准 hamel husain',
    'field-guide#handoff':'交接 断点续做 中断',
    'field-guide#reuse':'美团 重构',
    'ai-leverage-guide#coding':'不会写代码 不懂编程 零基础编程 编程入门 刚学编程 学编程 写代码入门',
    'ai-leverage-guide#research':'做调研 查资料 收集资料 整理资料 调研 搜集资料 文献调研',
    'ai-leverage-guide#research--review':'写综述 文献综述 整理文献 literature review 文献レビュー 문헌고찰',
    'ai-leverage-guide#research--paper':'论文 读论文 看论文 论文阅读 学术论文 论文总结 文献阅读 研究摘要',
    'ai-leverage-guide#writing--article':'写文章 写一篇文章 起草文章 文章大纲 文章提纲 文章写作',
    'prompt-context-engineering#overview':'学提示词 提示词入门 学习提示词',
    'ai-leverage-guide#map':'会议纪要 会议记录 整理会议纪要 会议总结 行动清单 零基础 新手 入门 开始学 新人 人工智能 小白 第一次用 从零开始',
    'ai-leverage-guide#writing':'写周报 周报模板 写通知 通知公告 会议通知',
    'prompt-context-engineering#templates':'提示词模板 prompt模板 提示词 prompt 怎么提问',
    'prompt-context-engineering#multimodal':'文件输入 1000行 1001行 读表格 漏行',
    'workshop#clean':'清洗表格 整理表格 制作表格 做表格 做excel 清洗数据 数据清洗 表格去重 数据去重 重复行 报名人数 统计 excel csv',
    'workshop#metrics':'到场率 百分比 加权平均 平均数 平均',
    'workshop#charts':'数据可视化 画图表 柱状图 画图',
    'workshop#feedback':'用户反馈 评论归类 用户访谈 反馈分类',
    'workshop#email':'写邮件 发邮件 邮件回复 询价 邮件模板',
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
  const filler = /(?:请问|请帮我|帮我|我刚装了|我是|换成|换到|如何解决|解决|进行|关于|我需要|能帮我|一篇|我想|我要|我在|怎样|怎么(?:办)?|能不能|为什么|有没有|如何|什么是|一个|两个|上一?次的|一周|一个好的|好的|能否|直接|刚刚|已经|在哪里|在哪|哪里|放在|一起|去掉|试试|切到|改成|切成|切换到|交给|做成|更换|使用|可以|实际|开启|打开|[吗呢啊吧呀把和了的该让我想请在用要去])/gu;
  const products={codex:'codex-guide',claude:'claude-code-guide',docker:'docker/',gemini:'google-ai-ecosystem',google:'google-ai-ecosystem',grok:'grok-ecosystem-guide',pencil:'pencil-docs-zh'};
  const normalizedInput = text => norm(String(text).replace(/\bcluade\b/ig,'claude'));
  function parse(value, lang='zh') {
    const full=normalizedInput(value).slice(0,200);
    let text=full, words=[];
    if (lang==='zh') {
      text=text.replace(/(claude|codex)\s*cli\b(?=.)/g,'$1 ').replace(/(?:想|开始|如何|怎么|系统)?学(?:习)?\s*ai\s*$/,' 入门')
        .replace(/配置文件(?:没有|没|不)生效/g,'配置不生效').replace(/命令(?:没找到|不存在)/g,'命令找不到')
        .replace(/画(?:一)?张/g,'画').replace(/重复的行/g,'重复行')
        .replace(/(两个|多个)助手/g,'子代理').replace(/(一起|同时)(?:干活|工作|执行|跑任务)/g,'并行');
      text=text.replace(pattern,term=>{words.push(term);return ' ';}).replace(filler,' ');
    }
    if(lang==='ja') text=text.replace(/(アカウント(?:切り替え|切替)|モデル(?:切り替え|変更)|使い方|読み方|切り替え|ログイン|設定)/gu,term=>{words.push(term);return ' ';});
    words.push(...text.match(/[a-z0-9_]+(?:[.\-_/][a-z0-9_]+)*|[\u3400-\u9fff]+|[\u3040-\u30ff\uac00-\ud7af]+|[^\s]+/giu)||[]);
    words=words.filter(x=>x!=='ai' && !/^(how|can|i|do|use|using|to|a|the|is|with|in|an|for|of|and)$/i.test(x));
    if(lang==='zh') words=words.filter(x=>!/^[\u3400-\u9fff]$/.test(x));
    const unique=[...new Set(words.length?words:[full])].slice(0,16);
    if(lang==='zh' && !words.length && /^(?:如何|怎么|怎样)?(?:用|使用)?ai(?:怎么用|如何使用|怎么使用)?[呀啊呢]?$/.test(full.replace(/ /g,'')))unique[0]='入门';
    const product=unique.find(term=>Object.hasOwn(products,term));
    return {full,words:unique,product,terms:[...new Set([full,...unique,'claude code'].filter(x=>x && (x!=='claude code'||unique.includes('claude'))))].sort((a,b)=>b.length-a.length)};
  }
  function prepare(item) {
    const slug=item.topic.href.replace(/^topics\//,'').replace(/(?:\.(en|ja|ko))?\.html$/,'');
    const partTags = item.target && item.target!==item.id ? aliases.get(slug+'#'+item.target) : '';
    const tags=[partTags,aliases.get(slug+'#'+item.id),aliases.get(item.id),item.aliases].filter(Boolean);
    const tagWords = new Set(norm(tags.join(' ')).split(' '));
    const extra=item.isTopic?norm(item.text):'';
    const name=norm(item.topic.title+' '+slug);
    const field=item.id?.startsWith('config-field-') && item.label.includes('<') ?
      norm(item.label).split('.').map(s=>/^<[^>]+>$/.test(s)?null:s) : null;
    return {...item,originalHeading:item.heading,field,partTags,tagWords,slug,name,tags:norm(tags.join(' ')),title:norm(item.label),
            heading:norm(item.heading),extra,body:norm(item.raw)};
  }
  function rank(items, query) {
    const {full,words,product}=query;
    if(!full)return [];
    const literal=full.replace(/^codex +/,'');
    const path=literal.includes('.')?literal.split('.'):null;
    const found=[];
    for(const item of items) {
      const {title,name,heading,body,slug,tags,extra}=item;
      // A field name in an error message should take readers to that exact key.
      if (item.id?.startsWith('config-field-')) {
        if (path && item.field?.length===path.length && item.field.every((key,i)=>key===path[i] || (key===null && /^[a-z0-9_-]+$/.test(path[i])))) {
          found.push({...item,score:1250});
          continue;
        }
        const tail=title.split('.').pop();
        if (literal===title || (literal===tail && literal.includes('_'))) {
          found.push({...item,score:literal===title?1400:1100});
          continue;
        }
      }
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
      const directPart=(!product || scoped) && item.partTags && words.some(w=>item.partTags.split(' ').includes(w));
      if (directPart) score+=135;
      // Product guides repeat every chapter title in their introductory map.
      const main=!item.target || item.target===item.id;
      const intent=words.some(w=>!Object.hasOwn(products,w) && item.tagWords.has(w));
      if (main && item.id==='config-reference' && literal==='config.toml')score+=140;
      if (main && item.id==='config-auth' && literal==='settings.json')score+=140;
      if (main && item.id==='design-workflow' && words.includes('figma') && words.includes('mcp'))score+=140;
      if (main && item.id==='profiles' && scoped && words.includes('profile'))score+=120;
      if (main && item.id==='third-party-models' && scoped && (words.includes('switch') || words.includes('바꾸기')))score+=75;
      if (main && item.id==='project-rules' && full.includes('.md'))score+=60;
      if (main && item.id==='dots' && words.includes('dot'))score+=25;
      if (item.target==='dots--part-9' && /dot/.test(full) && /停|关闭|取消/.test(full))score+=180;
      if (item.id==='learning-paths') score+=scoped && intent ? 155 : -130;
      if (main && intent && scoped && ['config-auth','extensions'].includes(item.id))score+=55;
      if (main && item.id==='config-auth' && scoped && words.length===2 && ['配置','设置','configuration','settings','設定','설정'].some(w=>words.includes(w)))score+=115;
      if (main && intent && scoped && ['account-switch','skill-engineering','permissions','whats-new'].includes(item.id))score+=95;
      if (main && item.id==='config-auth' && words.includes('配置文件') && words.length===1)score+=165;
      if (!product && slug==='ai-leverage-guide' && item.id==='map' && intent)score+=55;
      if (item.isTopic && title.startsWith(full) && full.length>=3)score+=40;
      if (main && item.id==='profiles' && words.includes('--profile'))score+=150;
      if (item.id==='commands' && words.includes('/status'))score+=140;
      if (item.id==='extensions' && words.includes('/mcp'))score+=90;
      if (main && item.id==='overview' && slug==='prompt-context-engineering' && words.some(w=>['学提示词','提示词入门'].includes(w)))score+=150;
      if (item.id?.startsWith('config-field-') && !focus)score-=120;
      if (!item.isTopic && !main && !direct && !heading.includes(full) && !directPart)continue;
      if(item.target===item.id && item.raw)score+=12;
      if(!focus && matches<words.length && !precise)continue;
      if(item.isTopic && /^https?:/.test(item.topic.href))score-=18;
      found.push({...item,score});
    }
    return found.sort((a,b)=>b.score-a.score);
  }
  window.LibrarySearch={parse,prepare,rank};
})();
