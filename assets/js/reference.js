/* Closed details must open for incoming links from the chapter reader. */
(() => {
  function locate(){
    if(!location.hash)return;
    let id;
    try{id=decodeURIComponent(location.hash.slice(1));}catch{return;}
    const target=document.getElementById(id);
    if(!target)return;
    for(let node=target;node;node=node.parentElement){
      if(node.tagName==='DETAILS')node.open=true;
    }
    target.scrollIntoView({block:'start',behavior:'instant'});
  }
  addEventListener('hashchange',locate);
  locate();
})();
