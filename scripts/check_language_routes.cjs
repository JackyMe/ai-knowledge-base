/* Exercise the actual language switcher, including clean URLs and chapter variants. */
const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const path=require('node:path');
const root=path.join(__dirname,'..');
const source=fs.readFileSync(path.join(root,'assets/js/i18n.js'),'utf8');
const languages=['zh','en','ja','ko'];
const suffix=lang=>lang==='zh'?'':'.'+lang;

function createPage(pathname, anchors=new Map(), menu=false){
  let redirected;
  const handlers=new Map();
  const elements=languages.map(lang=>({dataset:{lang},hreflang:lang,style:{},
    classList:{toggle(){}},setAttribute(){},
    addEventListener(name,fn){if(name==='click')handlers.set(lang,()=>{fn({preventDefault(){}});return this;});}
  }));
  const location={pathname,search:'?route=code',hash:'#setup',replace(x){redirected=x;}};
  const document={
    addEventListener(name,fn){if(name==='DOMContentLoaded')fn();},
    querySelectorAll(selector){
      if(selector==='.lang-switcher .lang-btn' && !menu)return elements;
      if(selector==='.guide-languages a[hreflang]' && menu)return elements;
      return [];
    },
    getElementById(id){
      return anchors.has(id)?{id,closest(){return {id:anchors.get(id)};}}:null;
    }
  };
  vm.runInNewContext(source,{window:{location,addEventListener(){}},navigator:{language:'en'},
    localStorage:{getItem(){return 'en';},setItem(){}}, document});
  assert(!redirected,pathname+' unexpectedly redirected');
  return function click(lang,id){
    location.hash='#'+id;
    const link=handlers.get(lang)();
    if(menu){
      assert.equal(link.search,location.search);
      return String(link.hash).replace(/^#/,'');
    }
    const target=pathname.replace(/(?:\.(en|ja|ko))?(?:\.html)?$/,'')+suffix(lang)+'.html';
    assert.equal(location.href.split('#')[0],target+location.search);
    return location.href.split('#')[1];
  };
}
for(const pathname of ['/index.en','/topics/codex-guide.en','/topics/docker/01-intro.ko','/index.en.html','/topics/codex-guide']){
  assert.equal(createPage(pathname)('ja','setup'),'setup');
}

const directory=path.join(root,'topics');
let count=0;
for(const filename of fs.readdirSync(directory).filter(f=>!(/\.(en|ja|ko)\.html$/.test(f)) && f.endsWith('.html'))){
  const stem=filename.slice(0,-5);
  const pages={};
  for (const lang of languages){
    const name=stem+suffix(lang)+'.html';
    const raw=fs.readFileSync(path.join(directory,name),'utf8');
    const anchors=new Map();
    for(const [,chapter,body] of raw.matchAll(/<section id="([^"]+)">([\s\S]*?)<\/section>/g)){
      anchors.set(chapter,chapter);
      for(const [,id] of body.matchAll(/\bid="([^"]+)"/g))anchors.set(id,chapter);
    }
    pages[lang]={name,anchors,go:createPage('/topics/'+name,anchors,raw.includes('class="guide-languages"'))};
  }
  for(const [from,source] of Object.entries(pages)){
    for(const [to,destination] of Object.entries(pages)){
      if(from===to)continue;
      for(const [id,owner] of source.anchors){
        const target=source.go(to,id);
        assert(destination.anchors.has(target),source.name+'#'+id+' -> '+destination.name+'#'+target);
        if (destination.anchors.has(owner) && id===owner) assert.equal(target,id);
        count++;
      }
    }
  }
  if(stem==='prompt-context-engineering'){
    assert.equal(pages.zh.go('en','templates--example-4'),'templates--item-3');
    assert.equal(pages.ko.go('zh','templates--item-7'),'templates--example-1');
    assert.equal(pages.zh.go('ja','templates--example-3'),'templates');
  }
  if(stem==='codex-guide'){
    assert.equal(pages.zh.go('ja','config-field-028'),'config-field-028');
    assert.equal(pages.zh.go('en','dots-usage'),'dots-usage');
  }
}
console.log('PASS clean URLs, project query strings and '+count+' cross-language chapter and deep-link destinations');
