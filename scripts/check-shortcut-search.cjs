/* Offline round trip: every named key and command must be discoverable in its tool. */
'use strict';
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const assert=require('node:assert/strict');
const read=name=>fs.readFileSync(path.join(__dirname,'../assets/js',name+'.js'),'utf8');
const probes={
  'Codex /btw':'codex-side', 'Codex /help':'codex-slash-list',
  'Codex /undo':'codex-rewind', 'Codex cmd + shift + p':'codex-desktop-commands',
  'codex 如何在桌面搜索文件':'codex-desktop-files', 'codex F8':'codex-voice',
  'Claude /buddy':'claude-code-buddy', 'cluade code /powerup':'claude-code-powerup',
  'CC /radio':'claude-code-radio', 'Claude Code 写到一半想切模型':'claude-code-draft-model',
  'Claude Code /rewind':'claude-code-rewind', 'Antigravity /undo':'antigravity-rewind',
  'agy /grill-me':'antigravity-grill-me', 'Antigravity 双击 Esc':'antigravity-transcript',
  'Antigravity 终端 Ctrl+K':'antigravity-quick-approve', 'Antigravity 桌面 Ctrl+K':'antigravity-find-chat',
  'Codex Ctrl + Z':'codex-suspend', 'Cursor /resume-codex':'grok-build-resume-codex',
  '/resume-claude':'grok-build-resume-claude','/resume-codex':'grok-build-resume-codex',
  '/antigravity-guide':'antigravity-official-guide','/import codex':'claude-code-import-preview',
  '/generative_ui':'antigravity-generative-ui','/pets':'codex-pet',
  'GitHub Copilot /rubber-duck':'copilot-rubber-duck', 'OpenCode /undo':'opencode-undo',
  'Kimi Code /btw':'kimi-btw','TRAE /side':'trae-side','Gemini CLI':'antigravity-migrate',
  '继续昨天的任务':'codex-resume', '恢复之前的会话':'codex-resume',
  'Ctrl+R':'codex-history','Ctrl+Shift+P':'codex-desktop-commands','双击 Esc':'codex-rewind',
  'Antigravity Ctrl+O':'antigravity-details','codex /pet':'codex-pet'
};
for(const suffix of ['','-en','-ja','-ko']){
  const context=vm.runInNewContext(read('shortcut-search')+';'+read('search-index'+suffix)+';({api:window.ShortcutSearch,rows:CONTENT_INDEX})',{window:{}});
  const {api,rows}=context;
  const all=[];
  let checked=0;
  for(const group of rows.filter(row=>row.actions)){
    const records=group.actions.map(fields=>api.prepare(group.id,fields));
    all.push(...records);
    for(const r of records){
      if(!['slash','terminal','key'].includes(r.kind))continue;
      for(const key of [r.action,r.win].filter(Boolean)){
        const short=r.kind==='slash'?key.split(' ')[0]:key;
        const scoped=group.label+' '+short;
        assert(api.score(r,api.parse(short))>=0,r.id+' · '+short);
        assert(api.score(r,api.parse(scoped))>=170,r.id+' · '+scoped);
        assert(api.home(records,scoped).results.some(x=>x.id===r.id),r.id+' not reachable from home');
        checked++;
      }
    }
  }
  for(const [query,id] of Object.entries(probes)){
    const parsed=api.parse(query);
    const hits=all.map(r=>[r.id,api.score(r,parsed)]).filter(([,s])=>s>=0).sort((a,b)=>b[1]-a[1]);
    assert.equal(hits[0]?.[0],id,query+' → '+hits.slice(0,3).map(h=>h[0]).join(' / '));
  }
  for(const q of ['no-such-action-987654321','/definitely-no-such-command','Ctrl+XYZZY']){
    assert(!all.some(r=>api.score(r,api.parse(q))>=0),q);
  }
  console.log('PASS',suffix.slice(1)||'zh',checked,'command and key lookups,',Object.keys(probes).length,'aliases and scenarios');
}
