/* Shared by the local command finder and the lazy home search. Exact key sequences,
   slash commands and shell flags retain punctuation. Search runs locally. A query in the address bar may be shared if the page URL is sent. */
(() => {
  'use strict';
  const tools = [
    ['claude-code', /\b(?:claude|cluade|claud)(?:[ -]*code)?\b|\bcc\b/iu],
    ['codex', /\b(?:openai[ -]*)?codex\b/iu],
    ['antigravity', /\b(?:google[ -]*)?(?:anti[ -]*gravity|agy|gemini[ -]*cli)\b/iu],
    ['copilot', /\b(?:github[ -]*)?co[ -]*pilot\b/iu],
    ['grok-build', /\b(?:grok(?:[ -]*build)?|cursor)\b/iu],
    ['opencode', /\bopen[ -]*code\b/iu],
    ['kimi', /\bkimi(?:[ -]*(?:code|cli))?\b/iu],
    ['trae', /\btrae(?:[ -]*cli)?\b/iu]
  ];
  const aliases = {
    'resume':'继续昨天的任务 继续上次 恢复上次 找回对话 重开 续接 历史记录 resume session continue reopen last thread 再開 続き 이어하기 복원',
    'side':'临时追问 旁问 插问 插一句 侧问 侧聊 不打断 side question btw 割り込み 別の質問 곁질문',
    'queue':'排队 追加 追问 任务队列 让它等一下 queue follow up pending 待ち行列 대기열',
    'undo':'撤回 撤消 撤销 回退 还原 回滚 退一步 撤销上一步 双击esc 连按两次esc rewind undo rollback revert 取り消し 巻き戻し 되돌리기 실행취소',
    'plan':'计划 规划 先看方案 计划模式 plan mode 計画 계획',
    'compact':'压缩上下文 压缩对话 对话太长 上下文满了 上下文快满 compact context window 要約 圧縮 맥락 압축',
    'fork':'另试一版 另开副本 分支 分叉 复制对话 fork branch 분기 分岐',
    'switch':'换号 换账号 切换账号 切换账户 退出登录 重新登录 switch account logout アカウント切替 계정전환',
    'voice':'听写 语音 语音输入 说话 麦克风 语音对话 voice dictate 音声 음성',
    'model':'选择模型 换模型 切换模型 推理强度 models model 切り替え 모델',
    'usage':'额度 用量 剩余 限额 费用 花费 quota costs limits 利用量 사용량',
    'review':'检查改动 查改动 查看差异 审查 审阅 代码评审 review diff 変更確認 변경검토',
    'newline':'换行 多行输入 未发送 不发送 回车 newline multiline 行を変える 改行 줄바꿈',
    'interrupt':'中断 停止 终止 打断 停下 cancel interrupt stop 中止 중단',
    'copy':'复制结果 回答内容 剪贴板 copy clipboard コピー 복사',
    'clear':'新会话 清空对话 清屏 新对话 空白会话 new chat clear reset',
    'train':'键位 快捷键 列出命令 快捷方式 帮助 keyboard help shortcuts キー操作 단축키',
    'play':'彩蛋 隐藏彩蛋 有趣 小宠物 宠物 伙伴 easter egg ペット 이스터에그'
  };
  const aliasesById = {
    resume:'resume continue resume-picker resume-scope desktop-reopen', side:'side btw side-chat ask-selection desktop-side btw-copy copy-btw',
    queue:'queue queue-edit edit-queue desktop-queue', undo:'rewind undo checkpoint',
    plan:'plan agents-plan', compact:'compact rewind-summary', fork:'fork branch worktree',
    switch:'switch-account two-accounts login login-status user', voice:'voice desktop-voice desktop-call voice-tap dictate skydive',
    model:'model ide-model desktop-model desktop-models', usage:'usage limits', review:'diff review desktop-diff ide-review',
    newline:'newline',interrupt:'interrupt desktop-stop',copy:'copy last-reply',clear:'clear new',
    terminal:'desktop-terminal',file:'desktop-files',draftmodel:'draft-model',
    train:'shortcuts palette keymap keybindings desktop-shortcuts help',play:'pet desktop-pet buddy'
  };
  const aliasesByAction = new Map();
  for(const [purpose,ids] of Object.entries(aliasesById)){
    for(const id of ids.split(' '))aliasesByAction.set(id,purpose);
  }
  const normalize = text => String(text||'').normalize('NFKC').toLowerCase()
    .replace(/(?:\bcommand(?=\s*\+)|cmd|⌘)/gu,'cmd').replace(/(?:control|⌃)/gu,'ctrl')
    .replace(/(?:option|⌥)/gu,'alt').replace(/⇧/gu,'shift')
    .replace(/\bescape\b/gu,'esc').replace(/\breturn\b/gu,'enter').replace(/\s+/gu,' ').trim();
  const pack = s => normalize(s).replace(/[\s+]+/g,'');
  const commandList = /^(?:常用|所有|全部|高频|使用|常见|键盘|编程)?(?:操作速查|快捷指令|指令|命令|命令大全|[键按]位|快捷键(?:大全|速查)?|速查|技巧|斜杠命令|命令速查|快捷方式|小抄|cmds?|commands?|shortcuts?|keyboard shortcuts?|keybind(?:ing)?s?|cheat ?sheet|コマンド|ショートカット|キー操作|단축키|명령어)$/iu;
  const highlights = /^(?:隐藏|好用|有趣|实用)?(?:大?彩蛋|小技巧|妙用|隐藏技巧|冷知识|隐藏功能|小窍门|hidden (?:gems?|features?)|easter eggs?|隠れた機能|裏技|숨은 기능|이스터에그)$/iu;
  const intentPatterns = [
    ['resume',/^(?:(?:回到|回去|找回|恢复|续接|接着|继续|重新打开|接上)[到之前昨天刚才那上次一个条以最近关闭掉旧原来的同面回先后误不小心断开进行中历史项目]{0,20}(?:对话|会话|工作|任务|项目|聊天|记录|进度|窗口|终端|做|聊|做下去)?|历史(?:对话|会话|记录)|resume(?: (?:my |last |previous )?(?:task|session|chat))?|continue (?:last|previous) (?:session|task)|前回の続き|セッション再開|再開|세션 ?복원|이어하기)$/iu],
    ['side',/^(?:(?:临时|中途|顺便|顺手|任务中|主任务|让主任务|插|单独)?(?:旁问|插问|侧问|侧聊|问一下|问一句|问个问题|不打断(?:主任务)?|追问一句)|side question|곁질문)$/iu],
    ['queue',/^(?:排队(?:发送|任务|消息)?|消息排队|消息队列|任务队列|忙时补一句|queue|대기열)$/iu],
    ['undo',/^(?:一键)?(?:撤回|撤消|撤销|回退|回滚|还原|恢复文件|只退对话|undo|rewind|rollback|取り消し|되돌리기)(?:文件|对话|一步|上一步|上一条|修改|代码|操作|会话|改动|消息)?$/iu],
    ['plan',/^(?:计划模式|规划模式|先看计划|先做计划|计划|plan(?: mode)?|計画|계획)$/iu],
    ['compact',/^(?:压缩(?:上下文|会话|对话)?|对话太长|上下文(?:太长|用完|快满|满)|compact|圧縮|맥락 ?압축)$/iu],
    ['fork',/^(?:另试一版|分叉|分支|复制(?:对话|会话)|fork)$/iu],
    ['voice',/^(?:语音|听写|语音输入|语音聊天|语音对话|voice|音声|음성)$/iu],
    ['review',/^(?:代码审查|审查|审阅|评审|看改动|检查改动|查看差异|diff|review)$/iu],
    ['switch',/^(?:换号|换账号|切换账户|切换账号|切换用户|切账号|换账户|账号切换|退出登录|switch account)$/iu],
    ['model',/^(?:切换模型|模型切换|换个模型|换模型|选模型|打开模型|切模型|切换第三方模型|switch model)$/iu],
    ['usage',/^(?:剩余|查询|看|查看)?(?:用量|额度|费用|配额|usage|quota)$/iu],
    ['interrupt',/^(?:停止|中断|终止|打断|停下|停止运行|interrupt|stop|中止|중단)(?:输出|操作|任务|执行|当前任务|当前工作)?$/iu],
    ['newline',/^(?:(?:输入|回车|多行|不发送|只)?换行(?:不发送|输入)?|多行输入|另起一行|加一行|new ?line|line break|改行|줄바꿈)$/iu],
    ['copy',/^(?:复制|拷贝|复制回复|复制回答|复制代码|复制最后一条|copy|复制结果|복사|コピー)$/iu],
    ['clear',/^(?:新开|另开|清空|清屏|新建|重开|重置|重新开始)(?:对话|会话|聊天|任务|上下文)?$/iu],
    ['terminal',/^(?:打开|启动|调出|开启)?(?:自带|内置)?终端(?:窗口|面板)?$/iu],
    ['file',/^(?:搜索|查|找|查找|打开|搜)文件$/iu],
    ['draftmodel',/^(?:写到一半|保留草稿|输入中|写了一半)(?:想|怎么)?(?:切换|换|切)模型$/iu],
    ['play',/^(?:宠物|终端宠物|小宠物|养宠物|宠物怎么开|pet|pets|伙伴|buddy|ペット)$/iu]
  ];
  const combos = /^(?:(?:cmd|ctrl|alt|shift|fn|win)[\s+]+|esc\b|f\d\d?$|tab$|enter$|⌥)/iu;
  const keySeq = /^(?:esc\s*(?:esc|[x×*]\s*2|两次|2次|连按两次)|(?:双击|按两次|连按两次|连续按两次|双按|两次|双敲|按两下|连按2次)\s*esc)$/iu;

  function parse(input){
    const full=normalize(input).slice(0,180);
    // A product embedded inside /resume-codex or /import codex is part of the action.
    const slashAt=full.search(/\/[-\w]/u);
    const identify=slashAt<0?full:full.slice(0,slashAt);
    let rest=full, tool='';
    let first=Infinity;
    for(const [key,rx] of tools){
      const i=identify.search(rx);
      if(i>=0 && i<first){first=i;tool=key;rest=full.replace(rx,' ').trim();}
    }
    if(tool)rest=rest.replace(/^(?:code)\b\s*/iu,'').trim();
    const surfacePrefixes={cli:/^(?:命令行|终端(?:版)?|cli\b|tui\b|コマンドライン|터미널)/iu,
      desktop:/^(?:桌面(?:应用|端|版)?|desktop\b|デスクトップ|데스크톱)/iu,
      ide:/^(?:编辑器|ide\b|vscode\b|vs code\b|エディター|편집기)/iu,
      mobile:/^(?:手机(?:上|端)?|移动端|mobile\b|モバイル|모바일)/iu,
      web:/^(?:网页(?:版)?|web\b|ブラウザ|웹)/iu};
    rest=rest.replace(/^(?:how (?:to|do i|can i)|please|can i)\s+/iu,'').replace(/\s+/gu,' ').trim();
    const gemini=/\bgemini[ -]*cli\b/iu.test(full);
    if(gemini&&!rest)rest='migration';
    rest=rest.replace(/^(?:我想|我要|我在|请问|如何|怎样|怎么|想|使用|用|在|查找|查|一个|的|里|中|要|能|去|看一下|[\s，。])+/gu,'')
      .replace(/(?:怎么办|怎么用|是什么|[呢吗啊了呀。！])+$/gu,'').trim();
    let surface='';
    for(const [name,prefix] of Object.entries(surfacePrefixes)){
      if(!prefix.test(rest))continue;
      if(rest==='终端'&&/打开终端/.test(full))break;
      surface=name;
      rest=rest.replace(prefix,'').replace(/^(?:上|的|里|中|怎么|如何|\s)+/u,'').trim();
      break;
    }
    if(rest.length>1)rest=rest.replace(/[?？]$/u,'').trim();
    if(/^(快捷键|按键)(?:\s|ctrl|alt|shift|cmd|esc)/iu.test(rest))rest=rest.replace(/^(快捷键|按键)\s*/u,'');
    if(keySeq.test(rest))rest='esc × 2';
    if(/^(?:迁移|移行|이전|migrate|migration)$/iu.test(rest)&&tool==='antigravity')rest='migration';
    const purpose=intentPatterns.find(([,pattern])=>pattern.test(rest))?.[0]||'';
    const gems=highlights.test(rest), list=!gems&&commandList.test(rest);
    const exactKey=combos.test(rest)||['?','/','@','!','$','↑','↓','←','→'].includes(rest);
    const slash=rest.match(/^\/[a-z0-9_-]+/i)?.[0];
    const terms=rest.split(/\s+/).filter(Boolean).slice(0,10);
    return {full,tool,surface,rest,purpose,list,gems,exactKey,slash,gemini,terms,needle:pack(rest)};
  }

  function prepare(tool,fields){
    const [id,action,title,how,tags,kind,surface,flags,win='']=fields;
    const slug=id.slice(tool.length+1);
    const group = ({'copilot-stop':'interrupt','grok-build-compact-mode':'display',
      'opencode-agents':'plan','trae-status':'usage','antigravity-copy-btw':'copy'})[id]||aliasesByAction.get(slug);
    const keys=normalize(tags+' '+(aliases[group]||''));
    const codes=[action,win].filter(Boolean).map(normalize);
    const commands=new Set((normalize(action+' '+tags).match(/\/[a-z0-9][\w-]*/gu)||[]));
    // A mention in the body is less relevant than an actual command or alias.
    const name=normalize(title);
    const keyAliases=[...normalize(tags).matchAll(/\b(?:ctrl|shift|cmd|alt|win|fn)(?:[ +]+(?:ctrl|shift|cmd|alt|win|fn))*[ +]+(?:[a-z0-9]\b|esc\b|enter\b|tab\b|space\b|f\d\d?\b|[.,_;→←↑↓-])/gu)].map(m=>pack(m[0]));
    if(/\besc\s+esc\b|双击\s*esc|两次\s*esc/iu.test(tags)&&id!=='copilot-undo')keyAliases.push('esc×2');
    if(id==='claude-code-help'||id==='antigravity-help')keyAliases.push('?','/');
    if(id==='opencode-palette')keyAliases.push('ctrlshiftp','cmdk');
    const surfaceNames={cli:'终端 命令行 terminal shell tui',desktop:'桌面 桌面端 app デスクトップ 데스크톱',mobile:'手机 移动端 mobile',ide:'编辑器 插件 扩展 editor',web:'网页 browser',all:'通用'};
    return {id,tool,slug,group,action,title,how,kind,surface,flags,win,keys,codes,commands,name,
      keyAliases,packed:codes.map(pack),packedKeys:pack(keys),text:normalize([action,win,title,tags,how,aliases[group],surface,kind,surfaceNames[surface]].join(' '))};
  }

  function score(record,q){
    const {tool,rest,needle,full,terms}=q;
    const {flags,slug,group,packed,codes,keys,name,text}=record;
    if(tool&&tool!==record.tool)return -1;
    if(q.surface&&q.surface!==record.surface)return -1;
    const boost=Number(flags.includes('s'))*6;
    if(!rest)return boost;
    if(q.gems)return flags.includes('p')?48+boost:flags.includes('g')?16+boost:-1;
    if(q.list){
      if(/快捷键|按键|键位|shortcuts?|keybind|キー操作|ショートカット|단축키/iu.test(rest))return record.kind==='key'?12+boost:group==='train'?15:-1;
      if(/斜杠/.test(rest))return record.kind==='slash'?15+boost:-1;
      return boost;
    }
    if(codes.includes(full)||codes.includes(rest)||packed.includes(needle))return 320+boost;
    if(q.slash){
      if(q.slash!==rest&&codes.some(c=>c.startsWith(rest)))return 302+boost;
      if(codes.some(c=>c.startsWith(q.slash+' ')))return 280+boost;
      if(record.commands.has(q.slash))return 210+boost;
      if(codes.some(c=>c.startsWith(rest)))return 170+boost;
      return -1;
    }
    if(record.kind==='slash'&&rest.startsWith('!')&&codes[0].startsWith(rest))return 205;
    if(q.exactKey){
      if(record.keyAliases.includes(needle))return 188+boost;
      if(/^f\d\d?$/.test(needle)&&keys.split(' ').includes(needle))return 177;
      if(needle==='/'&&record.kind==='slash'&&codes[0].startsWith('/'))return 118+boost;
      if(record.kind==='key'&&packed.some(c=>c.startsWith(needle+'→')||c.endsWith('→'+needle)))return 127;
      if(needle==='!'&&record.kind==='slash'&&codes[0].startsWith('!'))return 122;
      return -1;
    }
    if(q.purpose&&q.purpose===group){
      return 170+boost+(['resume','side','btw','undo','rewind','voice','pet','model','compact','queue','plan','usage','diff','switch-account'].includes(slug)?40:0);
    }
    if(q.purpose==='undo'&&record.id==='antigravity-transcript')return 192;
    if(q.purpose==='model'&&record.id==='claude-code-draft-model')return 162;
    if(q.purpose==='side'&&record.id==='antigravity-btw')return 216;
    if(q.purpose==='file'&&record.id==='antigravity-find-chat')return 150;
    if(rest==='migration'&&record.tool==='antigravity'&&['migrate','gemini-plugins','workflows'].includes(slug))return slug==='migrate'?250:130;
    if(q.purpose==='clear'&&['clear-view','redraw'].includes(slug))return rest==='清屏'?270:115;
    if(rest==='ctrl'&&record.kind==='key'&&record.packed.some(k=>k.includes('ctrl')))return 110;
    if(q.purpose&&group!==q.purpose)return -1;
    if(name.includes(rest))return 148+boost;
    if(codes.some(c=>c.startsWith(rest)||c.startsWith('/'+rest)))return 140+boost;
    if(keys.split(' ').includes(rest))return 110+boost;
    if(needle.length>=2&&record.packedKeys.includes(needle))return 98+boost;
    if(terms.length&&terms.every(t=>text.includes(t)))return 58+boost;
    if(rest.length>=3&&/[\u3400-\u9fff]/u.test(rest)){
      const significant=rest.replace(/(?:如何|怎么|想要|可以|使用|切换到|[我的了在想要下个])/gu,'');
      if(significant.length>=2&&text.includes(significant))return 44+boost;
    }
    return -1;
  }

  function home(records,query){
    const q=parse(query);
    const {tool,rest,list,gems,full,purpose,exactKey,slash}=q;
    const results=[];
    const intent=/^(?:resume|side|undo|queue|compact|play|newline|interrupt)$/.test(purpose);
    const compare=({ctrlk:'ctrlk',ctrlo:'ctrlo',ctrlr:'ctrlr',ctrls:'ctrls'})[q.needle]||
      ({undo:'undo',queue:'queue',resume:'resume',side:'side',newline:'newline',compact:'compact',interrupt:'interrupt'})[purpose];
    const named=tool&&(!rest||list||gems);
    const standalone=/^(?:cursor|opencode|open code|github copilot|copilot|trae(?:cli)?|kimi[ -]*(?:code|cli)|grok build|antigravity|agy|cc)$/i.test(full);
    const toolsOnly=standalone||named&&(list||gems||!rest&&!['claude-code','codex','grok-build','kimi'].includes(tool))||
      Boolean(!rest&&tool&&q.surface);
    const requestView=/^(?:工具对照|操作对照|同键不同用|快捷键对比|compare shortcuts|操作を比較|도구 비교)$/iu.test(rest);
    if(requestView)return {results:[{id:'compare',overview:true,compare:'undo'}],priority:true};
    const direct=Boolean(slash||rest.startsWith('!')||exactKey||intent||q.gemini||list||gems||toolsOnly||/^(?:[a-z]+[-\w]*\s+)?(?:--version|--help|agentview|doctor|--continue|--resume|resume|ultrathink|:heart:|pet|buddy|radio|powerup|stickers)$/.test(rest));
    const preferCourse=tool==='claude-code' && ['/status','/voice','/effort'].includes(rest);
    if(!direct&&!tool)return {results,priority:false};
    if(!tool&&direct&&!q.surface&&typeof compare==='string')results.push({id:'compare',compare,queryPart:'?task='+compare,overview:true});
    if(direct&&(list||gems||toolsOnly)){
      const kind=list&&/快捷键|按键|键位|shortcuts?|keybind|キー操作|ショートカット|단축키/iu.test(rest)?'key':list&&rest.includes('斜杠')?'slash':'';
      const anchor=gems?'gems':tool||(kind||q.surface?'all':'daily');
      const params=[];
      if(gems&&tool)params.push('tool='+tool);
      if(kind)params.push('kind='+kind);
      if(q.surface&&!gems&&(rest||!['kimi','copilot','opencode','trae'].includes(tool)))params.push('surface='+q.surface);
      const queryPart=params.length?'?'+params.join('&'):'';
      results.push({id:anchor,tool,queryPart,overview:true});
    }
    if(!rest&&!toolsOnly)return {results,priority:false};
    const matches=records.map(record=>({record,score:score(record,q)})).filter(item=>item.score>=(direct?0:145))
      .sort((a,b)=>b.score-a.score);
    for(const {record} of matches.slice(0,toolsOnly?3:9))results.push(record);
    return {results,priority:direct&&!preferCourse};
  }
  window.ShortcutSearch={prepare,parse,score,home};
})();
