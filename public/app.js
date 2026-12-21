const $=id=>document.getElementById(id);
let mode='login', currentUser=null;
function authMessage(t,ok=false){$('authMessage').textContent=t;$('authMessage').style.color=ok?'#6ee7b7':'#fca5a5'}
function setMode(next){mode=next;$('authTitle').textContent=mode==='login'?'Hesabına giriş yap.':'Yeni hesap oluştur.';$('authSubmit').textContent=mode==='login'?'Giriş yap':'Kayıt ol';$('switchText').textContent=mode==='login'?'Hesabın yok mu?':'Zaten hesabın var mı?';$('switchMode').textContent=mode==='login'?'Kayıt ol':'Giriş yap';$('password').autocomplete=mode==='login'?'current-password':'new-password';authMessage('')}
$('switchMode').addEventListener('click',()=>setMode(mode==='login'?'register':'login'));
async function api(path,options={}){const r=await fetch('/api'+path,{credentials:'same-origin',headers:{'Content-Type':'application/json',...(options.headers||{})},...options});const data=await r.json().catch(()=>({error:'Sunucu yanıtı okunamadı.'}));if(!r.ok)throw new Error(data.error||'İşlem başarısız.');return data}
function enter(user){currentUser=user;$('authScreen').hidden=true;$('app').hidden=false;$('accountEmail').textContent=user.email;$('avatar').textContent=user.email[0].toUpperCase();$('accountPlan').textContent=user.plan==='premium'?'Premium plan':'Ücretsiz plan';loadHistory()}
$('authForm').addEventListener('submit',async e=>{e.preventDefault();$('authSubmit').disabled=true;authMessage('İşleniyor…',true);try{const data=await api(mode==='login'?'/login':'/register',{method:'POST',body:JSON.stringify({email:$('email').value,password:$('password').value})});enter(data.user);authMessage('')}catch(err){authMessage(err.message)}finally{$('authSubmit').disabled=false}});
async function checkSession(){try{const d=await api('/me');enter(d.user)}catch{$('authScreen').hidden=false;$('app').hidden=true}}
async function loadHistory(){try{const d=await api('/history');$('messages').innerHTML='';d.messages.forEach(m=>addMessage(m.content,m.role==='user'?'user':'ai',false));if(d.messages.length){$('welcome').style.display='none';$('messages').style.display='flex'}}catch{}}
function addMessage(text,who,save=true){const el=document.createElement('div');el.className='message '+who;el.textContent=text;$('messages').appendChild(el);$('messages').style.display='flex';$('welcome').style.display='none';if(save)$('messages').scrollTop=$('messages').scrollHeight}
$('logout').addEventListener('click',async()=>{try{await api('/logout',{method:'POST',body:'{}'})}catch{}currentUser=null;$('app').hidden=true;$('authScreen').hidden=false;$('password').value='';setMode('login')});
function showPremium(){$('modalBackdrop').classList.add('open')}
$('premiumNav').addEventListener('click',showPremium);$('topPremium').addEventListener('click',showPremium);$('closeModal').addEventListener('click',()=>$('modalBackdrop').classList.remove('open'));$('laterBtn').addEventListener('click',()=>$('modalBackdrop').classList.remove('open'));$('modalBackdrop').addEventListener('click',e=>{if(e.target===$('modalBackdrop'))$('modalBackdrop').classList.remove('open')});
$('menuBtn').addEventListener('click',()=>$('sidebar').classList.toggle('open'));
$('newChat').addEventListener('click',()=>{$('messages').innerHTML='';$('messages').style.display='none';$('welcome').style.display='block';$('sidebar').classList.remove('open')});
$('settingsNav').addEventListener('click',()=>alert('Hesap ayarları sonraki sürümde eklenecek.'));
document.querySelectorAll('.suggestion').forEach(b=>b.addEventListener('click',()=>{$('messageInput').value=b.dataset.prompt;$('messageInput').focus()}));
$('chatForm').addEventListener('submit',async e=>{e.preventDefault();const message=$('messageInput').value.trim();if(!message)return;addMessage(message,'user');$('messageInput').value='';try{const d=await api('/chat',{method:'POST',body:JSON.stringify({message})});addMessage(d.reply,'ai')}catch(err){addMessage(err.message,'ai')}});
$('messageInput').addEventListener('input',()=>{$('messageInput').style.height='auto';$('messageInput').style.height=Math.min($('messageInput').scrollHeight,150)+'px'});
checkSession();
