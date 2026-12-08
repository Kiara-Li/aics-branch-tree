(function(g){'use strict';
// All DOM reads stay in this content script's visible conversation. No model/network calls.
function create(adapter,C,{getSession,isLoading,onChange,isActive:checkActive,onStatus=()=>{}}){
 let seen=new Map(),blockedFirst=null,lastFirst=null,pending=false,active=false;
 const body=el=>adapter.getMessageBody(el);
 function snapshot(){return adapter.getMessageElements().map((el,index)=>{const content=body(el),text=content.textContent||'',id=adapter.getMessageId(el),role=adapter.getMessageRole(el);return {el,content,text,id,role,index,key:id?role+':id:'+id:role+':index:'+index};});}
 const firstIdentity=messages=>messages[0]?messages[0].key+':'+C.fingerprint(messages[0].text):null;
 function reset(blockOld){seen=new Map();blockedFirst=blockOld?lastFirst:null;}
 function structural(m){const result=[];for(const el of m.content.querySelectorAll('h1,h2,h3,h4,h5,h6,strong,b')){if(el.closest('pre,code,button,[aria-hidden="true"]')||el.classList.contains('sr-only')||el.matches('li')&&el.querySelector('strong,b,h1,h2,h3,h4'))continue;const r=document.createRange();r.selectNodeContents(m.content);r.setEnd(el,0);const start=r.toString().length;let text=el.textContent||'';if(el.matches('li'))text=text.split(/[:：\n]/)[0];result.push({start,end:start+text.length,method:el.matches('strong,b')?'local-bold':'local-heading'});}return result;}
 async function scan(explicit=false){const s=getSession();if(!s||pending||isLoading()||s.settings.autoRecord===false)return;pending=true;try{active=explicit||await checkActive();if(!active){onStatus('inactive');return;}if(getSession()!==s||isLoading()||s.settings.autoRecord===false)return;
  const messages=snapshot(),first=firstIdentity(messages);onStatus(messages.length?'recording':'noMessages');if(blockedFirst){if(first===blockedFirst||!first)return;blockedFirst=null;}lastFirst=first;
  // A route change with a still-mounted old first message must not leak into the new session.
  const stable=[];const stamp=Date.now();
  for(const m of messages){const hash=C.fingerprint(m.text);let observation=seen.get(m.key);if(!observation||observation.hash!==hash){observation={hash,at:stamp,parentId:observation?.parentId??(m.index>=(s.continueAfterIndex??Infinity)?s.continueFromId:null)??'root'};seen.set(m.key,observation);}
   const streaming=m.role==='assistant'&&!messages.some(next=>next.role==='user'&&next.index>m.index)&&adapter.isStreaming(m.el);if((!explicit&&stamp-observation.at<1100)||streaming){onStatus('settling');break;}
   stable.push({...m,structural:s.autoMessages?.[m.key]?.fingerprint===hash&&s.autoMessages?.[m.key]?.version===3?[]:structural(m),parentId:observation.parentId});
  }
  const before=new Set(s.nodes.map(n=>n.id));if(C.ingest(s,stable)){const added=s.nodes.filter(n=>!before.has(n.id));onChange({focusId:added.find(n=>n.autoMessageKey===stable.at(-1)?.key)?.id||added[0]?.id});}
 }finally{pending=false;}}
 return {scan,reset,isActive:()=>active,messageCount:()=>snapshot().length};
}
g.BranchAuto={create};
})(globalThis);
