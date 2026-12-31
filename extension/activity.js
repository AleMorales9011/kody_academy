/* Observable request lifecycle. No conversation content is retained or sent. */
(() => {
  function createActivity(){
    let lastUser=null,lastReply=null,lastSize=null,initialized=false,pendingUntil=0,lastOutput=-Infinity,started=false,wasBusy=false;
    return {
      submit(now){pendingUntil=now+18000;lastOutput=-Infinity;started=false;},
      update({now,user,reply,size,busy=false,stream=false,audio=false,typing=false,voiceThinking=false,voiceSpeaking=false}){
        if(!initialized){lastUser=user;lastReply=reply;lastSize=size;initialized=true;}
        else{
          const newUser=user!=null&&user!==lastUser;
          const output=reply!=null&&(reply!==lastReply||size!==lastSize)&&size>0;
          if(newUser){pendingUntil=now+18000;lastOutput=-Infinity;started=false;}
          if(output && (newUser||busy||stream||wasBusy||pendingUntil>now)){started=true;lastOutput=now;}
          lastUser=user;lastReply=reply;lastSize=size;
        }
        if((busy||stream)&&!wasBusy){if(pendingUntil<=now&&!started)lastOutput=-Infinity;}
        if(voiceSpeaking||audio){pendingUntil=0;wasBusy=busy||stream;return 'speech';}
        if(voiceThinking){wasBusy=busy||stream;return 'processing';}
        if(stream && size>0 && (started||busy||pendingUntil>now)){started=true;lastOutput=now;}
        if(wasBusy&&!busy&&!stream){pendingUntil=0;}
        wasBusy=busy||stream;
        if((busy||stream)&&started)return 'responding';
        if(busy||stream)return 'processing';
        if(started&&now-lastOutput<1300)return 'responding';
        if(started){pendingUntil=0;started=false;}
        if(pendingUntil>now)return 'processing';
        return typing?'typing':'standby';
      }
    };
  }
  globalThis.JarvisActivity=Object.freeze({createActivity});
})();
