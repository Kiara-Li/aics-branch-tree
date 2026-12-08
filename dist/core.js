(function (global) {
  'use strict';
  const STATES=['adopted','modified','okay','undecided','rejected'];
  const PALETTE=['#5C8FB6','#8A70AD','#7F8D45','#4D9688','#B98046','#AD6A83'];
  const now=()=>new Date().toISOString();
  const uuid=()=>global.crypto?.randomUUID?.()||'b'+Date.now().toString(36)+Math.random().toString(36).slice(2);
  function canonicalUrl(input) { const u=new URL(input);return u.origin+u.pathname.replace(/\/$/,''); }
  function createSession(url,site,lang='en') {return {schema:1,url,site,title:'',createdAt:now(),revision:0,root:{versions:[]},nodes:[],ghosts:[],groups:[],events:[],settings:{lang,outlineMode:'once',autoRecord:true}};}
  function event(s,type,nodeIds=[],detail={}) {s.events.push({id:uuid(),type,nodeIds,at:now(),...detail});}
  function root(s){return s.root.versions.at(-1)||{v:0,text:'',questions:[]};}
  function rewriteRoot(s,text,questions=[]){const v={v:s.root.versions.length+1,text:text.trim(),questions:questions.map(x=>x.trim()).filter(Boolean),createdAt:now()};s.root.versions.push(v);event(s,'rewriteRoot',[],{version:v.v});return v;}
  function newGroup(s,label){const g={id:uuid(),name:label||'Direction '+(s.groups.length+1),color:PALETTE[s.groups.length%PALETTE.length]};s.groups.push(g);return g;}
  function addNode(s,data={}) {const p=data.parentId===undefined?s.nodes.filter(n=>['adopted','modified'].includes(n.state)).at(-1)?.id||'root':data.parentId;
    const parent=s.nodes.find(n=>n.id===p);let group=data.groupId||parent?.groupId;if(!s.groups.some(g=>g.id===group))group=newGroup(s).id;
    const n={id:uuid(),parentId:p,text:'',editedText:null,title:'',messageRole:null,messageIndex:null,messageId:null,state:'undecided',source:null,reason:'',createdAt:now(),groupId:group,position:null,noticeDismissed:false,...data};
    n.parentId=p;n.groupId=group;if(!STATES.includes(n.state))n.state='undecided';s.nodes.push(n);return n;}
  function descendants(s,id){const seen=new Set(), todo=[id];while(todo.length){const p=todo.pop();for(const n of s.nodes)if(n.parentId===p&&!seen.has(n.id)){seen.add(n.id);todo.push(n.id);}}return [...seen];}
  function reparent(s,id,parentId){if(parentId===id||descendants(s,id).includes(parentId))throw Error('A branch cannot contain itself.');if(parentId!=='root'&&!s.nodes.some(n=>n.id===parentId))throw Error('Parent not found.');const n=s.nodes.find(n=>n.id===id);if(!n)throw Error('Node not found.');n.parentId=parentId;n.position=null;}
  function deleteNode(s,id){const n=s.nodes.find(n=>n.id===id);if(!n)return;for(const c of s.nodes)if(c.parentId===id)c.parentId=n.parentId;if(n.autoKey){s.ignoredAutoKeys??=[];s.ignoredAutoKeys.push(n.autoKey);}if(s.continueFromId===id)s.continueFromId=null;s.nodes=s.nodes.filter(x=>x.id!==id);for(const g of s.ghosts){g.pins=g.pins.filter(p=>p.nodeId!==id);const covered=new Set(g.pins.flatMap(p=>p.sentenceIndices||[]));g.pinnedSentences=covered.size;g.remainingSentences=Math.max(0,g.totalSentences-covered.size);}s.ghosts=s.ghosts.filter(g=>g.pins.length);}
  function sentenceSpans(text,lang='en'){let spans=[];if(global.Intl?.Segmenter){for(const part of new Intl.Segmenter(lang,{granularity:'sentence'}).segment(text))if(part.segment.trim())spans.push({start:part.index,end:part.index+part.segment.length});}else{const re=/[^.!?。！？]+[.!?。！？]*/g;let m;while((m=re.exec(text)))if(m[0].trim())spans.push({start:m.index,end:m.index+m[0].length});}return spans;}
  function updateGhost(s,node,text,start,end){if(node.messageRole!=='assistant')return;let g=s.ghosts.find(g=>g.messageIndex===node.messageIndex&&g.messageId===node.messageId);if(!g){g={id:uuid(),messageIndex:node.messageIndex,messageId:node.messageId,totalSentences:0,pins:[]};s.ghosts.push(g);}const spans=sentenceSpans(text,s.settings.lang);g.totalSentences=spans.length;g.pins.push({nodeId:node.id,start,end});const covered=new Set();for(const pin of g.pins){pin.sentenceIndices=[];spans.forEach((span,i)=>{if(pin.start<span.end&&pin.end>span.start){pin.sentenceIndices.push(i);covered.add(i);}});}g.pinnedSentences=covered.size;g.remainingSentences=Math.max(0,g.totalSentences-covered.size);}
  function display(n){return n.editedText??n.text;}
  function layout(s){
    const coords={root:{x:280,y:55}},levels=new Map();
    function depth(n,seen=new Set()){if(seen.has(n.id))return 1;seen.add(n.id);const p=s.nodes.find(x=>x.id===n.parentId);return p?1+depth(p,seen):1;}
    for(const n of s.nodes){const d=depth(n);if(!levels.has(d))levels.set(d,[]);levels.get(d).push(n);}
    let y=180;
    for(const [,nodes]of [...levels].sort((a,b)=>a[0]-b[0])){nodes.forEach((n,i)=>coords[n.id]=n.position||{x:nodes.length===1?280:150+(i%2)*260,y:y+Math.floor(i/2)*125});y+=Math.ceil(nodes.length/2)*125+20;}
    return {coords,width:Math.max(560,...Object.values(coords).map(p=>p.x+115)),height:Math.max(300,...Object.values(coords).map(p=>p.y+75))};
  }
  function outline(s,lang=s.settings.lang){const zh=lang==='zh', labels=zh?['出发点','已定','先留着','还没想好','已放下','未钉上的内容','出发点版本','事件时间线']:['Starting point','Chosen','Keeping for now','Undecided','Set aside','Unpinned content','Starting-point versions','Events'];let lines=['# Branch Tree', '',s.url,'',`## ${labels[0]}`,root(s).text||'—',''];const groups=[['adopted','modified'],['okay'],['undecided'],['rejected']];groups.forEach((states,i)=>{lines.push(`## ${labels[i+1]}`);if(i===2)for(const q of root(s).questions)lines.push('- ? '+q);for(const n of s.nodes.filter(n=>states.includes(n.state))){lines.push('- '+display(n).replace(/\n/g,'\n  '));if(n.editedText!==null)lines.push('  - Original: '+n.text.replace(/\n/g,'\n    '));if(n.contextState)lines.push('  - Follow-up: '+n.contextState);if(n.continuesNodeIds?.length)lines.push('  - Continues: '+n.continuesNodeIds.join(', '));lines.push('  - State: '+n.state+'; source: '+(n.source||'—')+'; id: '+n.id+'; parent: '+n.parentId+'; message role: '+(n.messageRole||'manual')+'; saved: '+n.createdAt);if(n.reason)lines.push('  - Reason: '+n.reason.replace(/\n/g,' '));}lines.push('');});lines.push(`## ${labels[5]}`);for(const g of s.ghosts)lines.push('- Message '+(g.messageIndex+1)+': about '+g.remainingSentences+' unpinned sentences; not a reading assessment.');lines.push('',`## ${labels[6]}`);for(const v of s.root.versions)lines.push(`- v${v.v} · ${v.createdAt}: ${v.text}`,...v.questions.map(q=>'  - ? '+q));lines.push('',`## ${labels[7]}`);for(const e of s.events)lines.push(`- ${e.at} · ${e.type} · ${e.nodeIds.join(', ')} · delivery: ${e.delivery||'local action'}${e.version?' · version: '+e.version:''}`);return lines.join('\n');}
  function template(s,type,ids=[],lang=s.settings.lang){const zh=lang==='zh', picked=ids.map(id=>s.nodes.find(n=>n.id===id)).filter(Boolean);const chosen=s.nodes.filter(n=>['adopted','modified'].includes(n.state)).map(display).join('\n- ');const kept=s.nodes.filter(n=>n.state==='okay').map(display).join('\n- ');const undecided=[...root(s).questions,...s.nodes.filter(n=>n.state==='undecided').map(display)].join('\n- ');const rejected=s.nodes.filter(n=>n.state==='rejected').map(display).join('\n- ');
    if(type==='attachOutline')return zh?`这是我目前的框架。你可以在里面自由展开，但如果你的想法超出了这个框架，请直接说明它超出了。\n【出发点】${root(s).text}\n【已定】${chosen}\n【先留着】${kept}\n【还没想好】${undecided}\n【已放下】${rejected}`:`This is my current framework. Explore freely within it, and explicitly say when an idea goes beyond it.\n[Starting point] ${root(s).text}\n[Chosen] ${chosen}\n[Keeping for now] ${kept}\n[Undecided] ${undecided}\n[Set aside] ${rejected}`;
    if(type==='pullBack')return zh?`这不是我想要的方向。我想从这里继续：${picked.map(display).join('\n')||root(s).text}\n我已经放下的是：${rejected}\n请从这里展开，先不要提新的大方向。`:`This is not the direction I want. I want to continue from: ${picked.map(display).join('\n')||root(s).text}\nI have set aside: ${rejected}\nDevelop this direction without proposing a new overall direction yet.`;
    if(type==='compare')return zh?`请比较以下几个方向各会导向什么。不要推荐，也不要提出新选项。\n${picked.map((n,i)=>`${i+1}. ${display(n)}`).join('\n')}`:`Compare where these directions could lead. Do not recommend one or introduce new options.\n${picked.map((n,i)=>`${i+1}. ${display(n)}`).join('\n')}`;
    return root(s).text;
  }
  // Local references trace what a sent prompt continues; they do not infer adoption or authorship.
  const GENERIC=new Set('a an the this that these those i you we it its is are be been was were to of for from on in with and or but how what why can could would should may might do does did more new idea ideas option options direction directions approach approaches design designing interface interfaces interaction interactions future interesting quite think like use using make create project about'.split(' '));
  const normalize=text=>String(text).normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  function terms(text){return [...new Set(normalize(text).split(/\s+/).filter(x=>!GENERIC.has(x)&&(x.length>=4||/^(vr|ar|ai|3d|ux|hci|llms?)$/.test(x))).map(x=>x.replace(/s$/,'')))];}
  const topicLabel=node=>(node.title||display(node)).replace(/^\s*(?:\d+\s*[.)、:\-]\s*|#{1,6}\s*)/,'').trim();
  function matchDirections(nodes,text){
    const normalized=normalize(text), words=new Set(terms(text)),matches=[];
    for(const node of nodes){if(node.originalChanged||node.state==='rejected'||node.contextState==='not-main-idea')continue;
      const label=topicLabel(node), phrase=normalize(label), tokens=terms(phrase);
      const exact=(phrase.length>=3||/^(vr|ar|ai|3d|ux)$/.test(phrase))&&(' '+normalized+' ').includes(' '+phrase+' '),hits=tokens.filter(x=>words.has(x));
      if(!exact&&!hits.length)continue;
      const needle=exact?phrase:hits[0],at=normalized.indexOf(needle),prefix=normalized.slice(Math.max(0,at-65),at);
      if(/(?:dont|don t|do not|avoid|reject|instead of|not interested in|不选|不要|不走|放弃)\s*(?:\w+\s+){0,4}$/.test(prefix))continue;
      matches.push({nodeId:node.id,score:exact?100+tokens.length:10+hits.length,terms:exact?tokens:hits,method:exact?'phrase-in-prompt':'terms-in-prompt'});
    }
    return matches.sort((a,b)=>b.score-a.score);
  }
  function candidates(text,structural=[],role='assistant',references=[]){
    const out=[];
    function add(start,end,method){while(start<end&&/\s/.test(text[start]))start++;while(end>start&&/\s/.test(text[end-1]))end--;end=Math.min(end,start+220);if(end-start<2||out.some(x=>start<x.end&&end>x.start))return;out.push({text:text.slice(start,end),start,end,method});}
    if(role==='user'){
      // Keep the user's exact subject phrases, including more than one subject in a prompt.
      const phrasePatterns=[/\b(?:invisible|unseen)\s+(?:interfaces?|interactions?|games?|gameplay)\b/ig,/\b(?:3D|immersive|virtual reality)\s+games?\b/ig,/\b(?:gameplay|game mechanics)\b/ig];
      for(const ref of references){const label=topicLabel(ref);if(label.length<3)continue;let at=text.toLowerCase().indexOf(label.toLowerCase());if(at>=0)add(at,at+label.length,'user-reference');}
      for(const pattern of phrasePatterns){let m;while((m=pattern.exec(text)))add(m.index,m.index+m[0].length,'user-topic');}
      const tech=/\b(?:LLMs?|VR|AR|HCI|UX|3D)\b/ig;let m;while((m=tech.exec(text)))add(m.index,m.index+m[0].length,'user-topic');
      if(!out.length){const ai=/\bAI\b/.exec(text);if(ai)add(ai.index,ai.index+ai[0].length,'user-topic');}
      if(!out.length){const first=/[^\n.!?。！？]+[.!?。！？]?/.exec(text);if(first)add(first.index,first.index+Math.min(first[0].length,180),'user-sentence');}
    }else{
      // Only headings and bold text qualify as AI main ideas. Plain prose/list items do not.
      const spans=structural.filter(x=>['local-heading','local-bold','local-structure'].includes(x.method)).sort((a,b)=>(a.method==='local-heading'?-1:0)-(b.method==='local-heading'?-1:0));
      for(const span of spans)add(span.start,span.end,span.method);
      if(!out.length){const bold=/\*\*([^*\n]+)\*\*|__([^_\n]+)__/g;let m;while((m=bold.exec(text))){const quote=m[1]||m[2],at=m.index+2;add(at,at+quote.length,'local-bold');}const headings=/(?:^|\n)#{1,6}\s+([^\n]+)/g;while((m=headings.exec(text))){const at=m.index+m[0].indexOf(m[1]);add(at,at+m[1].length,'local-heading');}}
    }
    return out.sort((a,b)=>a.start-b.start).slice(0,role==='user'?6:12);
  }
  function ingest(s,messages){
    if(s.settings.autoRecord===false)return false;
    s.autoMessages??={};s.ignoredAutoKeys??=[];let changed=false;
    for(const m of messages){
      if(!m.text.trim()||!['user','assistant'].includes(m.role))continue;
      const hash=fingerprint(m.text),old=s.autoMessages[m.key];if(old?.fingerprint===hash&&old.version===3)continue;
      const prior=messages.filter(x=>x.index<m.index),priorAssistant=prior.filter(x=>x.role==='assistant').at(-1),priorUser=prior.filter(x=>x.role==='user').at(-1);
      const options=priorAssistant?s.nodes.filter(n=>n.autoMessageKey===priorAssistant.key&&n.messageRole==='assistant'):[];
      const references=m.role==='user'?matchDirections(options,m.text):[];
      const explicit=s.nodes.find(n=>n.id===(m.parentId&&m.parentId!=='root'?m.parentId:s.continueFromId));
      let parent=old?.parentId??m.parentId??'root';
      if(m.role==='user'){
        const continued=new Set(references.map(x=>x.nodeId));if(!continued.size&&explicit&&options.some(n=>n.id===explicit.id))continued.add(explicit.id);
        for(const option of options){option.contextState=continued.has(option.id)?'continued':'not-continued';option.followedByMessageKey=m.key;}
        const previousUser=priorUser&&s.nodes.find(n=>n.autoMessageKey===priorUser.key&&!n.originalChanged);
        parent=references[0]?.nodeId||explicit?.id||previousUser?.id||'root';
      }else{
        const userNode=priorUser&&s.nodes.find(n=>n.autoMessageKey===priorUser.key&&!n.originalChanged);parent=userNode?.id||parent;
      }
      const refNodes=references.map(ref=>s.nodes.find(n=>n.id===ref.nodeId)).filter(Boolean);
      const spans=candidates(m.text,m.structural,m.role,refNodes),keys=new Set(spans.map(x=>m.key+':'+x.start+':'+x.text));
      for(const n of s.nodes.filter(n=>n.autoMessageKey===m.key&&!keys.has(n.autoKey))){
        if(old?.fingerprint===hash){if(!n.corrected&&!['adopted','modified'].includes(n.state))n.contextState='not-main-idea';continue;}
        if(n.state==='undecided'&&!n.editedText&&!n.title&&!n.corrected&&!n.position&&!s.nodes.some(c=>c.parentId===n.id))s.nodes=s.nodes.filter(x=>x.id!==n.id);else n.originalChanged=true;
      }
      let primary=null;
      for(const span of spans){
        const key=m.key+':'+span.start+':'+span.text;if(s.ignoredAutoKeys.includes(key))continue;
        let actualParent=parent;
        if(m.role==='user'&&primary)actualParent=primary.id;
        if(m.role==='assistant'&&priorUser){const topics=s.nodes.filter(n=>n.autoMessageKey===priorUser.key&&!n.originalChanged),match=matchDirections(topics,span.text)[0];actualParent=match?.nodeId||parent;}
        const existing=s.nodes.find(n=>n.autoKey===key);if(existing){existing.messageFingerprint=hash;existing.messageIndex=m.index;delete existing.originalChanged;if(!existing.corrected&&existing.parentId!==actualParent&&existing.id!==actualParent&&!descendants(s,existing.id).includes(actualParent))existing.parentId=actualParent;existing.continuesNodeIds=references.map(ref=>ref.nodeId);if(existing.contextState==='not-main-idea')delete existing.contextState;primary??=existing;continue;}
        const node=addNode(s,{text:span.text,parentId:s.nodes.some(n=>n.id===actualParent)?actualParent:'root',messageRole:m.role,messageId:m.id,messageIndex:m.index,selectionStart:span.start,selectionEnd:span.end,autoKey:key,autoMessageKey:m.key,extraction:span.method,messageFingerprint:hash,source:null,continuesNodeIds:references.map(x=>x.nodeId)});primary??=node;changed=true;
      }
      if(!root(s).v&&m.role==='user'&&m.index===0){rewriteRoot(s,m.text.slice(0,220));s.root.versions.at(-1).automatic=true;}
      s.autoMessages[m.key]={fingerprint:hash,parentId:parent,version:3};changed=true;
    }
    return changed;
  }
  function fingerprint(text){let h=2166136261;for(let i=0;i<text.length;i++)h=Math.imul(h^text.charCodeAt(i),16777619);return (h>>>0).toString(36)+':'+text.length;}
  const api={candidates,matchDirections,terms,ingest,fingerprint,STATES,PALETTE,now,uuid,canonicalUrl,createSession,event,root,rewriteRoot,newGroup,addNode,descendants,reparent,deleteNode,sentenceSpans,updateGhost,display,layout,outline,template};global.BranchCore=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
