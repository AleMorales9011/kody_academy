const chapters=[
 ['Testing foundations','Investigate and triage a payment discount defect; design a test evidence report.'],
 ['Testing through delivery','Build equivalence partitions, boundary cases, and a decision table for a retail checkout.'],
 ['Test management & code foundations','Implement a small Java object model and validate it with SQL queries and tests.'],
 ['APIs and data integrity','Write and test HTTP requests against a free practice API; explain status codes and contracts.'],
 ['UI automation','Build a maintainable Playwright UI test with locators, assertions and a page object.'],
 ['Test engineering toolchain','Set up tests, fixtures, Maven or npm scripts and a simple CI workflow.'],
 ['AI systems & security','Test authentication and authorization boundaries and a basic AI workflow safely.'],
 ['Release readiness','Design an end-to-end QA release gate with risk, evidence and defect triage.']
];
const el=id=>document.getElementById(id),select=el('chapter');
chapters.forEach(([title],i)=>select.add(new Option(`${i+1}. ${title}`,String(i))));
let context={chapter:null,completed:0,steps:0,weakAreas:[]};
chrome.storage.local.get(['projectUrl','lastChapter'],data=>{el('project').value=data.projectUrl||'';if(data.lastChapter!=null)select.value=String(data.lastChapter);});
select.addEventListener('change',()=>chrome.storage.local.set({lastChapter:Number(select.value)}));
el('project').addEventListener('change',()=>{const url=el('project').value.trim();if(url&&(!url.startsWith('https://chatgpt.com/')&&!url.startsWith('https://chat.openai.com/'))){el('status').textContent='Use a ChatGPT project URL on chatgpt.com.';return;}chrome.storage.local.set({projectUrl:url,projectId:projectIdFromUrl(url)});});
el('readProgress').addEventListener('click',async()=>{
 const [tab]=await chrome.tabs.query({active:true,currentWindow:true});
 if(!tab?.url?.startsWith('https://alemorales9011.github.io/kody_academy/')){el('status').textContent='First open your Kody Academy page in this Chrome window.';return;}
 try{const result=await chrome.scripting.executeScript({target:{tabId:tab.id},world:'MAIN',func:()=>{
  try{const weak=typeof p!=='undefined'&&typeof QUESTIONS!=='undefined'?Object.entries(p.stats||{}).filter(([id,s])=>s&&s.attempts>0&&(s.lastCorrect===false||s.correct<s.attempts)).sort((a,b)=>(b[1].attempts-b[1].correct)-(a[1].attempts-a[1].correct)).slice(0,8).map(([id])=>QUESTIONS.find(q=>q.id===id)?.text||id):[];return {weakAreas:weak,chapter:typeof kodyActive==='function'&&typeof KODY_TRACK!=='undefined'?(KODY_TRACK[kodyActive()]?.stageIndex??7):0,completed:typeof kodyActive==='function'?kodyActive():0,steps:typeof KODY_TRACK!=='undefined'?KODY_TRACK.length:0};}catch{return null;}
 }});
 const data=result?.[0]?.result;if(!data){el('status').textContent='Kody is still loading; try again.';return;}
 context=data;select.value=String(context.chapter);el('context').textContent=`${context.completed}/${context.steps} completed track steps. Next: Chapter ${context.chapter+1}.`;
 el('status').textContent='Progress read locally. Nothing uploaded.';
 }catch(e){el('status').textContent='Could not read page progress. Refresh Kody and retry.';}
});
el('launch').addEventListener('click',async()=>{
 const n=Number(select.value),[title,task]=chapters[n];
 const prompt=`Act as my interactive Kody Academy SDET laboratory instructor. Chapter ${n+1}: ${title}. Practical lab: ${task}\n\nMy Kody Academy track progress: ${context.steps?`${context.completed}/${context.steps} steps`:'not synchronized'}. Known weak areas from previous missed questions: ${context.weakAreas?.length?context.weakAreas.join(' | '):'none provided'}. Prioritize these gaps when relevant to this chapter; do not invent new mistakes.\n\nUse beginner-friendly English. Teach in this order: concept map (general to specific), WHAT it is, WHY it matters, WHEN to choose it, HOW to implement it, a real-world QA example, then one tiny coding task at a time. Require me to type the code and explain what it does. Do not reveal the full solution before I attempt. Use fenced code blocks for code and terminal commands. Spot confusing concepts and assess my reasoning. End with an applied lab checkpoint and five retrieval questions based on mistakes. Never assume a tool or locator exists without checking. Start with the conceptual map and first question.`;
 try{await navigator.clipboard.writeText(prompt);el('status').textContent='Lab prompt copied. Paste it into the ChatGPT window.';}catch(e){el('status').textContent='Clipboard blocked. Copy permission may be required.';return;}
 const url=el('project').value.trim();const safe=/^https:\/\/(chatgpt\.com|chat\.openai\.com)\//.test(url)?url:'https://chatgpt.com/';
 chrome.storage.local.set({projectUrl:url,projectId:projectIdFromUrl(url),lastChapter:n});chrome.tabs.create({url:safe});
});

// Toggle the decorative ChatGPT project HUD without touching conversation data.
chrome.storage.local.get(["enabled"],v=>{el("hudEnabled").checked=v.enabled!==false;});
el("hudEnabled").addEventListener("change",()=>chrome.storage.local.set({enabled:el("hudEnabled").checked}));

// Bind the HUD to the project ID, rather than the landing page's exact URL.
el('useCurrentProject').addEventListener('click',async()=>{
 const [tab]=await chrome.tabs.query({active:true,currentWindow:true});
 const match=tab?.url?.match(/^https:\/\/(?:chatgpt\.com|chat\.openai\.com)\/g\/(g-p-[a-f0-9]{32})(?:-[^\/]*)?(?:\/|$)/i);
 if(!match){el('status').textContent='Open your Kody ChatGPT Project or a chat inside it first.';return;}
 const origin=new URL(tab.url).origin;
 const url=origin+'/g/'+match[1]+'/project';
 el('project').value=url;
 await chrome.storage.local.set({projectUrl:url,projectId:match[1].toLowerCase(),enabled:true});
 el('enabled').checked=true;
 el('status').textContent='Kody Project linked. Refresh ChatGPT to display the HUD.';
});

function projectIdFromUrl(url){try{const u=new URL(url);return u.hostname==='chatgpt.com'?u.pathname.match(/^\/g\/(g-p-[a-f0-9]{32})(?:-[^/]*)?(?:\/|$)/i)?.[1].toLowerCase()||null:null;}catch{return null;}}
