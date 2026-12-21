/* A bookmark is a public chapter ID. Never persist prompts, form values or search terms here. */
(() => {
  'use strict';
  const lang = document.documentElement.lang.split('-')[0];
  const words = ({
    zh: ['收藏本章','已收藏','我的收藏','移除','本机浏览器未允许保存，离开此页后更改会丢失。','标记这一步完成','已完成，可取消','下一步','回顾路线','回到练习','已完成','继续','已复制链接','复制本章链接','本机保存'],
    en: ['Save chapter','Saved','Saved chapters','Remove','Storage unavailable. Changes last only on this page.','Mark step complete','Completed · undo','Next step','Review path','Back to exercise','Completed','Continue','Link copied','Copy chapter link','This browser'],
    ja: ['保存','保存済み','保存した章','削除','保存できないため、変更はページを離れると失われます。','この手順を完了','完了済み・取り消す','次へ','ルートを復習','練習へ戻る','完了','続ける','コピーしました','章のリンクをコピー','このブラウザー'],
    ko: ['이 장 저장','저장됨','저장한 장','삭제','저장할 수 없어 페이지를 떠나면 사라집니다.','이 단계 완료','완료 · 취소','다음 단계','경로 복습','실습으로 돌아가기','완료','계속','링크 복사됨','장 링크 복사','이 브라우저']
  })[lang];
  const [bookmark,saved,shelf,remove,unavailable,mark,unmark,next,review,back,doneLabel,resume,copied,copyLink,local] = words;
  const copy = {bookmark,saved,shelf,remove,unavailable,mark,unmark,next,review,back,doneLabel,resume,copied,copyLink,local};
  const fallback = new Map();
  let available = true;
  function read(key, defaultValue) {
    if (fallback.has(key)) return fallback.get(key);
    try {
      const value = localStorage.getItem(key);
      return value ? JSON.parse(value) : defaultValue;
    } catch { return defaultValue; }
  }
  function write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      fallback.delete(key);
    } catch {
      available = false;
      fallback.set(key,value);
    }
    window.dispatchEvent(new Event('studychange'));
  }
  function pathKey(route) { return 'pkb-steps-v1:' + route.id; }
  // A translated task shares its progress, even if the display order changes.
  function stepKey(step) {
    return step.href.replace(/\.(en|ja|ko)\.html(?=#|$)/, '.html');
  }
  // Program projects use the same completion record as the full course.
  function courseStep(step) {
    const parts = stepKey(step).match(/^topics\/(codex|claude-code)-guide\.html#([\w-]+)$/);
    return parts && {key:'learning-guide-v2:'+parts[1], id:parts[2]};
  }
  function lessonIds(key) {
    const data=read(key,[]);
    return new Set(Array.isArray(data)?data.filter(v=>typeof v==='string'):[]);
  }
  function done(route) {
    const values = read(pathKey(route),[]);
    const completed = new Set();
    for (const step of route.steps) {
      const course=courseStep(step);
      const id=stepKey(step);
      if (course ? lessonIds(course.key).has(course.id) : Array.isArray(values) && values.includes(id)) completed.add(id);
    }
    return completed;
  }
  function setDone(route,step,complete) {
    const course=courseStep(step);
    const completed = course ? lessonIds(course.key) : done(route);
    const id = course ? course.id : stepKey(step);
    if (complete) completed.add(id);
    else completed.delete(id);
    write(course ? course.key : pathKey(route),Array.from(completed));
  }
  function saves() {
    const list = read('pkb-stars-v1',[]);
    return Array.isArray(list) ? list.filter(e=>typeof e==='string') : [];
  }
  function save(key,yes) {
    const next = saves().filter(s=>s!==key);
    if (yes) next.unshift(key);
    write('pkb-stars-v1',next);
  }
  function routeHref(route,step,base) {
    const url = new URL(step.href,base);
    url.searchParams.set('route',route.id);
    return url.href;
  }
  window.study = {copy,done,stepKey,setDone,saves,save,routeHref,lessonIds,write,
    get available(){return available;}};
})();
