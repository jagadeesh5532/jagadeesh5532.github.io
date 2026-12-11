(function(){
var b=document.querySelector('.burger'),n=document.querySelector('.hd nav');
if(b&&n){b.addEventListener('click',function(){var o=n.classList.toggle('open');b.setAttribute('aria-expanded',o)})}
document.querySelectorAll('form.q').forEach(function(form){
 form.addEventListener('submit',async function(e){
  e.preventDefault();
  var btn=form.querySelector('[type=submit]'),ok=form.querySelector('.ok'),orig=btn.textContent,p={};
  new FormData(form).forEach(function(v,k){p[k]=v});
  btn.textContent='Sending…';btn.disabled=true;
  try{
   var r=await fetch(form.action,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(p)});
   if(r.ok){form.reset();btn.textContent='✓ Sent. I will reply within 24 hours.';btn.style.background='#1b6b3a';if(ok)ok.style.display='block';
    setTimeout(function(){btn.textContent=orig;btn.style.background='';btn.disabled=false},6000)}
   else throw 0;
  }catch(x){btn.textContent='Failed. Please try again';btn.style.background='#b3261e';
   setTimeout(function(){btn.textContent=orig;btn.style.background='';btn.disabled=false},4000)}
 });
});
})();
