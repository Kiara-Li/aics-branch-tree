(function(g){
 const fallbackRoles=new WeakMap();
 const headingRole=el=>{const text=el.textContent.replace(/[\s:：\u200b]/g,'').toLowerCase();return /^(yousaid|你说)/.test(text)?'user':/^(chatgptsaid|chatgpt说)/.test(text)?'assistant':null;};
 function messages(){
  const main=document.querySelector('[data-app-shell-active-page="true"]')||document;
  const explicit=[...main.querySelectorAll('[data-message-author-role="user"], [data-message-author-role="assistant"], [data-turn="user"], [data-turn="assistant"], [data-message-role="user"], [data-message-role="assistant"]')];
  if(explicit.length)return explicit.filter(el=>(el.getClientRects().length||[...el.children].some(child=>child.getClientRects().length))&&!el.closest('[hidden],[inert],[aria-hidden="true"]')&&!el.parentElement.closest('[data-message-author-role], [data-turn="user"], [data-turn="assistant"], [data-message-role]'));
  // New layouts may expose author headings rather than the older data attribute.
  const headings=[...main.querySelectorAll('h1,h2,h3,h4,h5,h6,[role="heading"]')].filter(el=>headingRole(el)&&el.getClientRects().length&&!el.closest('[hidden],[inert],[aria-hidden="true"]'));
  return headings.map(heading=>{let el=heading.parentElement;while(el.parentElement&&el.parentElement!==main&&headings.filter(h=>el.parentElement.contains(h)).length===1)el=el.parentElement;fallbackRoles.set(el,headingRole(heading));return el;});
 }
 g.BranchAdapters.all.push(g.BranchAdapters.make({site:'chatgpt',host:'chatgpt.com',messages,
 body:el=>{const blocks=[...el.querySelectorAll('.markdown, .whitespace-pre-wrap, [data-message-content], .prose')].filter(node=>node.getClientRects().length);if(!blocks.length)return el;let common=blocks[0];while(common!==el&&!blocks.every(node=>common.contains(node)))common=common.parentElement;return common;},
 streaming:el=>{const role=el.getAttribute('data-message-author-role')||el.getAttribute('data-turn')||el.getAttribute('data-message-role')||fallbackRoles.get(el);if(role!=='assistant')return false;const stop=[...document.querySelectorAll('button[data-testid="stop-button"], button[aria-label="Stop streaming"]')].some(button=>button.getClientRects().length&&!button.disabled);return !!(el.closest('[data-is-streaming="true"]')||el.querySelector('[data-is-streaming="true"]')||stop&&messages().filter(node=>(node.getAttribute('data-message-author-role')||node.getAttribute('data-turn')||node.getAttribute('data-message-role')||fallbackRoles.get(node))==='assistant').at(-1)===el);},
 role:el=>el.getAttribute('data-message-author-role')||el.getAttribute('data-turn')||el.getAttribute('data-message-role')||fallbackRoles.get(el),
 input:()=>document.querySelector('#prompt-textarea[contenteditable="true"], textarea#prompt-textarea, [contenteditable="true"][role="textbox"]'),
 send:()=>document.querySelector('button[data-testid="send-button"], button[aria-label="Send prompt"], button[aria-label="发送提示"]')}));
})(globalThis);
