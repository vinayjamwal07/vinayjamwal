const menu=document.querySelector('.menu')
function closeMenu(){menu.setAttribute('aria-expanded','false')}
menu.addEventListener('click',()=>menu.setAttribute('aria-expanded',String(menu.getAttribute('aria-expanded')!=='true')))
document.addEventListener('click',e=>{if(!menu.contains(e.target))closeMenu()})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){closeMenu();menu.focus()}})
document.querySelectorAll('details').forEach(item=>item.addEventListener('toggle',()=>{
 if(item.open)document.querySelectorAll('details[open]').forEach(s=>{if(s!==item)s.open=false})
 if(typeof track==='function')track()
}))
const dialog=document.getElementById('detail'),article=dialog.querySelector('article')
function lab(){
 const account=article.querySelector('#account'),cache=article.querySelector('#cache'),permission=article.querySelector('#permission')
 const decide=()=>{
  let status=account.value, allowed=status==='active'&&permission.value==='yes'
  let reason=status==='locked'?'The directory shows a locked account.':status==='offline'?'The app cannot verify the account, so it fails closed.':!allowed?'The account is active, but the user has no permission to view this report.':'The directory confirms the account is active and the user has permission to view the report.'
  let reconcile=cache.value==='empty'?'There is no cached status.':status==='offline'?'A saved status cannot prove the account is still active.':cache.value!==status?'The cached status is stale. The directory takes precedence.':'The cache matches the directory.'
  let field=article.querySelector('.decision')
  field.classList.toggle('allowed',allowed)
  field.querySelector('strong').textContent=allowed?'Access granted':'Access denied'
  field.querySelector('span').textContent=reason+' '+reconcile
 }
 ;[account,cache,permission].forEach(el=>el.addEventListener('change',decide))
 article.querySelector('.reset').onclick=()=>{account.value='locked';cache.value='active';permission.value='yes';decide()}
 decide()
}
document.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>{
 const key=b.dataset.open
 document.querySelector('#category').textContent=b.querySelector('small').textContent.split(' · ')[0]
 article.replaceChildren(document.getElementById(key).content.cloneNode(true))
 if(key==='lab')lab()
 dialog.showModal();dialog.scrollTop=0
})
dialog.querySelector('.close').onclick=()=>dialog.close()
dialog.addEventListener('click',e=>{
 const r=dialog.getBoundingClientRect()
 if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close()
})
dialog.onclose=()=>{if(typeof play==='function')play()}
