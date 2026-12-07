'use strict';
let queue=Promise.resolve();
chrome.runtime.onInstalled.addListener(()=>chrome.storage.local.setAccessLevel({accessLevel:'TRUSTED_CONTEXTS'}));
chrome.runtime.onMessage.addListener((message,sender,reply)=>{
 const host=(()=>{try{return new URL(sender.url).hostname;}catch{return '';}})();
 if(!['chatgpt.com','claude.ai','gemini.google.com'].includes(host))return;
 if(message.type==='active'){chrome.tabs.query({active:true,lastFocusedWindow:true}).then(tabs=>reply({ok:true,active:tabs.some(tab=>tab.id===sender.tab?.id)})).catch(()=>reply({ok:false,active:false}));return true;}
 if(message.type==='identify'){reply({ok:true,tabId:sender.tab?.id});return;}
 if(!['load','save','delete'].includes(message.type)||typeof message.key!=='string')return;
 let url;try{url=new URL(message.key);}catch{return;}if(url.hostname!==host)return;
 const key='bt:session:'+message.key;
 queue=queue.catch(()=>{}).then(async()=>{try{
 if(message.type==='load'){const data=await chrome.storage.local.get(key);reply({ok:true,session:data[key]||null});}
 if(message.type==='save'){const data=await chrome.storage.local.get(key),old=data[key];if(old?old.revision!==message.expectedRevision:message.expectedRevision!==0){reply({ok:false,conflict:true,session:old||null});return;}const session=message.session;if(!session||session.url!==message.key){reply({ok:false,error:'Invalid session'});return;}session.revision=(old?.revision||0)+1;await chrome.storage.local.set({[key]:session});reply({ok:true,revision:session.revision});}
 if(message.type==='delete'){await chrome.storage.local.remove(key);reply({ok:true});}
 }catch(error){reply({ok:false,error:error.message});}});
 return true;
});
chrome.action.onClicked.addListener(tab=>{if(tab.id)chrome.tabs.sendMessage(tab.id,{type:'toggle'}).catch(()=>{});});
