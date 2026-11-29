const $=id=>document.getElementById(id);
const DB='scriptStudioPwa_v1';
let data=JSON.parse(localStorage.getItem(DB)||'null')||{folders:[],scripts:[],currentFolder:null};
let currentScript=null, modalAction=null, deferredInstall=null, selectedBlock=null, saveTimer;
const uid=()=>Math.random().toString(36).slice(2,10);
const persist=()=>{localStorage.setItem(DB,JSON.stringify(data));$('saveStatus').textContent='Salvo';};
function toast(msg){const t=$('toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),1900)}
function view(which){$('libraryView').hidden=which!=='library';$('editorView').hidden=which!=='editor'}
function parentFolder(id){return data.folders.find(f=>f.id===id)}
function render(){
 view('library'); $('searchInput').value='';
 const path=[];let p=data.currentFolder;while(p){const f=parentFolder(p);if(!f)break;path.unshift(f);p=f.parent}
 $('breadcrumbs').innerHTML=`<button class="crumb" data-root>Biblioteca</button>`+path.map(f=>` / <button class="crumb" data-folder="${f.id}">${escapeHtml(f.name)}</button>`).join('');
 $('breadcrumbs').querySelector('[data-root]').onclick=()=>{data.currentFolder=null;render()};
 $('breadcrumbs').querySelectorAll('[data-folder]').forEach(b=>b.onclick=()=>{data.currentFolder=b.dataset.folder;render()});
 const folders=data.folders.filter(f=>f.parent===data.currentFolder);
 const scripts=data.scripts.filter(s=>s.folder===data.currentFolder);
 $('folderGrid').innerHTML=folders.map(f=>`<button class="tile folder" data-openfolder="${f.id}"><span class="tile-icon">📁</span><span class="tile-name">${escapeHtml(f.name)}</span><span class="tile-meta">${data.scripts.filter(s=>s.folder===f.id).length} roteiros</span><span class="tile-menu" data-foldermenu="${f.id}">···</span></button>`).join('');
 $('scriptGrid').innerHTML=scripts.map(s=>`<button class="tile cover" data-openscript="${s.id}"><div class="cover-art" style="${s.cover?`background-image:url('${s.cover}')`:''}">${s.cover?'': '✎'}</div><div class="tile-info"><span class="tile-name">${escapeHtml(s.title||'Sem título')}</span><span class="tile-meta">Roteiro</span></div><span class="tile-menu" data-scriptmenu="${s.id}">···</span></button>`).join('');
 $('emptyState').hidden=folders.length+scripts.length>0;
 $('folderGrid').querySelectorAll('[data-openfolder]').forEach(el=>el.onclick=e=>{if(e.target.closest('[data-foldermenu]'))return;data.currentFolder=el.dataset.openfolder;render()});
 $('scriptGrid').querySelectorAll('[data-openscript]').forEach(el=>el.onclick=e=>{if(e.target.closest('[data-scriptmenu]'))return;openScript(el.dataset.openscript)});
 $('folderGrid').querySelectorAll('[data-foldermenu]').forEach(el=>el.onclick=e=>{e.stopPropagation();folderMenu(el.dataset.foldermenu)});
 $('scriptGrid').querySelectorAll('[data-scriptmenu]').forEach(el=>el.onclick=e=>{e.stopPropagation();scriptMenu(el.dataset.scriptmenu)});
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function ask(title,placeholder,action){$('modalTitle').textContent=title;$('modalInput').placeholder=placeholder;$('modalInput').value='';$('modal').hidden=false;modalAction=action;$('modalInput').focus()}
$('cancelModal').onclick=()=>$('modal').hidden=true;
$('confirmModal').onclick=()=>{const v=$('modalInput').value.trim();if(!v)return toast('Digite um nome primeiro.');if(modalAction)modalAction(v);$('modal').hidden=true};
$('modalInput').onkeydown=e=>{if(e.key==='Enter')$('confirmModal').click()};
$('newFolderBtn').onclick=()=>ask('Nova pasta','Nome da pasta',name=>{data.folders.push({id:uid(),name,parent:data.currentFolder});persist();render()});
$('newScriptBtn').onclick=()=>ask('Novo roteiro','Nome do roteiro',name=>{const s={id:uid(),title:name,folder:data.currentFolder,cover:'',blocks:[]};data.scripts.push(s);persist();openScript(s.id)});
function folderMenu(id){const f=parentFolder(id);const choice=prompt(`Pasta: ${f.name}\nDigite: renomear ou excluir`);if(choice==='renomear')ask('Renomear pasta','Novo nome',n=>{f.name=n;persist();render()});if(choice==='excluir'){if(confirm('Excluir a pasta e mover seu conteúdo para a biblioteca?')){data.folders=data.folders.filter(x=>x.id!==id);data.folders.filter(x=>x.parent===id).forEach(x=>x.parent=f.parent);data.scripts.filter(x=>x.folder===id).forEach(x=>x.folder=f.parent);persist();render()}}}
function scriptMenu(id){const s=data.scripts.find(x=>x.id===id);const choice=prompt(`Roteiro: ${s.title}\nDigite: renomear, capa, mover ou excluir`);if(choice==='renomear')ask('Renomear roteiro','Novo título',n=>{s.title=n;persist();render()});if(choice==='capa'){currentScript=id;$('coverPicker').click()}if(choice==='mover'){const opts=['(biblioteca)',...data.folders.map(f=>f.name)];const dest=prompt('Digite o nome da pasta de destino ou deixe vazio para biblioteca:\n'+opts.join('\n'));s.folder=data.folders.find(f=>f.name===dest)?.id||null;persist();render()}if(choice==='excluir'&&confirm('Excluir este roteiro?')){data.scripts=data.scripts.filter(x=>x.id!==id);persist();render()}}
$('coverPicker').onchange=async e=>{const file=e.target.files[0];if(!file)return;const s=data.scripts.find(x=>x.id===currentScript);s.cover=await fileToData(file,700);persist();render();e.target.value=''};
function openScript(id){currentScript=id;const s=data.scripts.find(x=>x.id===id);$('scriptTitle').value=s.title;$('canvas').innerHTML='';s.blocks.forEach(drawBlock);$('canvasHint').hidden=s.blocks.length>0;view('editor')}
$('homeBtn').onclick=()=>{persist();render()};$('backBtn').onclick=()=>{persist();render()};
$('scriptTitle').oninput=()=>{const s=data.scripts.find(x=>x.id===currentScript);s.title=$('scriptTitle').value;debounceSave()};
function debounceSave(){ $('saveStatus').textContent='Salvando…';clearTimeout(saveTimer);saveTimer=setTimeout(()=>{persist()},500)}
function drawBlock(b){const el=document.createElement('div');el.className='block'+(b.type==='image'?' image-block':'');el.dataset.id=b.id;el.style.left=(b.x||30)+'px';el.style.top=(b.y||30)+'px';if(b.type==='image'){const img=document.createElement('img');img.src=b.content;el.append(img)}else{el.contentEditable='true';el.innerHTML=b.content||'Clique para escrever…';el.addEventListener('input',()=>{b.content=el.innerHTML;debounceSave()})}
 const tools=document.createElement('div');tools.className='block-tools';const del=document.createElement('button');del.textContent='Excluir';del.onclick=e=>{e.stopPropagation();const s=data.scripts.find(x=>x.id===currentScript);s.blocks=s.blocks.filter(x=>x.id!==b.id);el.remove();$('canvasHint').hidden=s.blocks.length>0;persist()};tools.append(del);el.append(tools);
 el.addEventListener('pointerdown',e=>{if(e.target.closest('.block-tools')||el.isContentEditable)return;selectBlock(el);const rect=$('canvas').getBoundingClientRect(),startX=e.clientX,startY=e.clientY,ox=b.x||30,oy=b.y||30;el.setPointerCapture(e.pointerId);const move=ev=>{b.x=Math.max(0,ox+ev.clientX-startX);b.y=Math.max(0,oy+ev.clientY-startY);el.style.left=b.x+'px';el.style.top=b.y+'px'};const up=()=>{el.removeEventListener('pointermove',move);el.removeEventListener('pointerup',up);debounceSave()};el.addEventListener('pointermove',move);el.addEventListener('pointerup',up)});
 el.onclick=()=>selectBlock(el);$('canvas').append(el);return el}
function selectBlock(el){document.querySelectorAll('.block.selected').forEach(x=>x.classList.remove('selected'));selectedBlock=el;el.classList.add('selected')}
$('addTextBtn').onclick=()=>{const s=data.scripts.find(x=>x.id===currentScript),b={id:uid(),type:'text',x:35+(s.blocks.length%4)*25,y:40+s.blocks.length*55,content:'Clique para escrever…'};s.blocks.push(b);$('canvasHint').hidden=true;const el=drawBlock(b);el.focus();selectBlock(el);debounceSave()};
$('addImageBtn').onclick=()=>$('imagePicker').click();
$('imagePicker').onchange=async e=>{const file=e.target.files[0];if(!file)return;const s=data.scripts.find(x=>x.id===currentScript),b={id:uid(),type:'image',x:50,y:60+s.blocks.length*25,content:await fileToData(file,1100)};s.blocks.push(b);$('canvasHint').hidden=true;drawBlock(b);debounceSave();e.target.value=''};
async function fileToData(file,max){return new Promise((resolve,reject)=>{const img=new Image(),url=URL.createObjectURL(file);img.onload=()=>{const scale=Math.min(1,max/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=Math.round(img.width*scale);c.height=Math.round(img.height*scale);c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(url);resolve(c.toDataURL('image/jpeg',.82))};img.onerror=reject;img.src=url})}
$('boldBtn').onclick=()=>{if(selectedBlock?.isContentEditable){selectedBlock.focus();document.execCommand('bold');selectedBlock.dispatchEvent(new Event('input'))}else toast('Selecione um bloco de texto primeiro.')};
$('headingBtn').onclick=()=>{if(selectedBlock?.isContentEditable){selectedBlock.focus();document.execCommand('formatBlock',false,'h1');selectedBlock.dispatchEvent(new Event('input'))}else toast('Selecione um bloco de texto primeiro.')};
$('themeBtn').onclick=()=>document.body.classList.toggle('light');
$('searchInput').oninput=()=>{const q=$('searchInput').value.toLowerCase();document.querySelectorAll('.tile').forEach(el=>el.hidden=!el.textContent.toLowerCase().includes(q))};
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredInstall=e;$('installBtn').hidden=false});
$('installBtn').onclick=async()=>{if(!deferredInstall)return;deferredInstall.prompt();await deferredInstall.userChoice;deferredInstall=null;$('installBtn').hidden=true};
if('serviceWorker'in navigator && location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>{});
render();
