chrome.runtime.onMessage.addListener((msg,sender,reply)=>{
 if(msg?.type==='JARVIS_TAB'){reply({ok:true,tabId:sender.tab?.id??null});return;}
 if(msg?.type==='JARVIS_AUDIO'){reply({ok:true,audible:sender.tab?.audible===true});return;}
});
