const $ = selector => document.querySelector(selector)
const all = selector => Array.from(document.querySelectorAll(selector))
const menu = $('.toggle')
const nav = $('#nav')
function toggle(open) {
  menu.setAttribute('aria-expanded', String(open))
  nav.classList.toggle('open', open)
}
menu.onclick = () => {
  const opening = menu.getAttribute('aria-expanded') !== 'true'
  toggle(opening)
  if (opening) nav.querySelector('a').focus({preventScroll:true})
}
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) toggle(false)
})
document.addEventListener('focusin', event => {
  if (!nav.contains(event.target) && !menu.contains(event.target)) toggle(false)
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    toggle(false)
    menu.focus()
  }
})
const links = all('#nav a')
function activeSection() {
  const line = innerHeight * .35
  const active = links.filter(a => $(a.hash).getBoundingClientRect().top <= line).pop()
  const contactVisible = $('#contact').getBoundingClientRect().top <= line
  for (const a of links) {
    if (a === active && !contactVisible) a.setAttribute('aria-current', 'location')
    else a.removeAttribute('aria-current')
  }
}
window.addEventListener('scroll', activeSection, {passive:true})
window.addEventListener('resize', () => {toggle(false); activeSection()})
activeSection()

// Keep the original clay portrait still. Only the surrounding symbols move.
const tiles = all('.tile')
const calm = matchMedia('(prefers-reduced-motion: reduce)')
$('#home').addEventListener('pointermove', event => {
  if (event.pointerType !== 'mouse' || calm.matches) return
  const x = event.clientX / innerWidth - .5
  const y = event.clientY / innerHeight - .5
  tiles.forEach((tile,i) => {
    const depth = [-16,19,28][i]
    tile.style.translate = x*depth + 'px ' + y*depth + 'px'
  })
})
$('#home').onpointerleave = () => tiles.forEach(tile => tile.style.translate = '0 0')

const reader = $('#caseReader')
const cases = all('template[data-title]')
let returnTo
function showCase(id) {
  const current = cases.find(item => item.id === id)
  if (!current) return
  const next = cases[(cases.indexOf(current)+1) % cases.length]
  $('#caseBody').replaceChildren(current.content.cloneNode(true))
  $('#caseTitle').textContent = current.dataset.title
  $('#category').textContent = current.dataset.topic
  $('#nextCase').textContent = next.dataset.short
  $('#nextCase').onclick = () => showCase(next.id)
  if (!reader.open) reader.showModal()
  reader.scrollTop = 0
  $('#caseTitle').setAttribute('tabindex', '-1')
  $('#caseTitle').focus({preventScroll:true})
}
all('[data-case]').forEach(button => {
  button.setAttribute('aria-haspopup','dialog')
  button.onclick = () => { returnTo = button; showCase(button.dataset.case) }
})
reader.addEventListener('close', () => {
  if (returnTo) returnTo.focus({preventScroll:true})
})
reader.onclick = event => {
  const r = reader.getBoundingClientRect()
  const outside = event.clientX < r.left || event.clientY < r.top ||
    event.clientX > r.right || event.clientY > r.bottom
  if (event.target === reader && outside) reader.close()
}

// AccessFlow uses only the three visible fictional inputs. No network or storage.
const fields = [$('#account'), $('#cache'), $('#permission')]
const examples = {
  locked:  ['locked', 'active', 'yes'],
  missing: ['active', 'active', 'no'],
  offline: ['offline', 'active', 'yes'],
  ok:      ['active', 'active', 'yes']
}
const presets = all('[data-test]')
const recent = []
function evaluateRequest(status, cache, permission) {
  const allowed = status === 'active' && permission === 'yes'
  let reason
  if (status === 'locked') reason = 'Alex’s directory account is locked.'
  else if (status === 'offline') reason = 'The directory is unavailable, so the app can’t verify Alex’s account.'
  else if (permission === 'no') reason = 'Alex’s account is active, but the report permission is missing.'
  else reason = 'Alex has an active account and permission to read the report.'
  let comparison
  if (cache === 'none') comparison = 'There’s no cached status to compare.'
  else if (status === 'offline') comparison = 'The saved status alone can’t grant access.'
  else if (cache !== status) comparison = 'The cached status is stale. The directory takes priority.'
  else comparison = 'The cached status agrees with the directory.'
  return {allowed, message:reason + ' ' + comparison}
}
function decide() {
  const values = fields.map(field => field.value)
  const {allowed, message} = evaluateRequest(...values)
  $('output').classList.toggle('good', allowed)
  $('output strong').textContent = allowed ? 'Access granted' : 'Access denied'
  $('output span').textContent = message
  for (const b of presets) {
    const match = examples[b.dataset.test].every((value,i) => value === values[i])
    b.setAttribute('aria-pressed', String(match))
  }
  const key = values.join('/')
  if (recent[0]?.key === key) return
  const [account, cache, permission] = fields.map(field => field.selectedOptions[0].textContent)
  recent.unshift({key,allowed,description:account+' · Cache '+cache.toLowerCase()+' · Permission '+permission.toLowerCase()})
  if (recent.length > 3) recent.pop()
  const rows = recent.map(entry => {
    const row = document.createElement('li')
    const info = document.createElement('span')
    const verdict = document.createElement('b')
    info.textContent = entry.description
    verdict.textContent = entry.allowed ? 'Granted' : 'Denied'
    row.classList.toggle('good', entry.allowed)
    row.append(info,verdict)
    return row
  })
  $('#log').replaceChildren(...rows)
}
function preset(key) {
  fields.forEach((field,i) => field.value = examples[key][i])
  decide()
}
presets.forEach(b => b.onclick = () => {
  preset(b.dataset.test)
  if (matchMedia('(max-width:820px)').matches) {
    $('#report').scrollIntoView({block:'start'})
  }
})
fields.forEach(field => field.onchange = decide)
$('#resetLab').onclick = () => {recent.length=0; preset('locked')}
$('#tryDenied').onclick = () => preset('missing')
preset('locked')
