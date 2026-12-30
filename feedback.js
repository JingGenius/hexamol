/* Feedback form. Sends only what the visitor typed, only when they press Send, through Web3Forms. Put the Web3Forms access key below; until then the form stays switched off. */
(function(){
var KEY='28df28df-12b5-4077-b23f-fee0b45d5535';
var on=KEY.indexOf('PASTE_')!==0,f=document.getElementById('fb'),off=document.getElementById('fb-off'),r=document.getElementById('fb-r'),s=document.getElementById('fb-s');
if(!f)return;
if(!on){off.style.display='block';[].forEach.call(f.querySelectorAll('input,select,textarea,button'),function(x){x.disabled=true});return}
s.addEventListener('click',function(){
 var m=document.getElementById('fb-m').value.trim();
 if(document.getElementById('fb-b').value)return;
 if(m.length<5){r.textContent='Please write a few words first.';return}
 s.disabled=true;r.textContent='Sending...';
 var body={access_key:KEY,subject:'HexaMol feedback',from_name:'HexaMol site',topic:document.getElementById('fb-k').value,message:m},em=document.getElementById('fb-e').value.trim();
 if(em)body.email=em;
 fetch('https://api.web3forms.com/submit',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(body)})
 .then(function(x){return x.json()}).then(function(j){
  if(j&&j.success){r.textContent='Sent. Thank you.';document.getElementById('fb-m').value=''}else{r.textContent='It did not go through ('+((j&&j.message)||'no reason given')+'). Please email us instead.';s.disabled=false}})
 .catch(function(){r.textContent='It did not go through (the browser could not reach the form service). Please email us instead.';s.disabled=false});
});
})();
