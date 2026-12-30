// The page's own few steps: language, the banner of the right store, and the demo. Nothing is sent or kept.
{
  const $ = id => document.getElementById(id), body = document.body
  const speak = lang => {
    body.dataset.lang = document.documentElement.lang = lang
    for (const b of document.querySelectorAll('.tongue button')) b.hidden = b.dataset.to === lang
  }
  for (const b of document.querySelectorAll('.tongue button')) b.onclick = () => speak(b.dataset.to)
  // Spanish for whoever is in Mexico, English everywhere else (the user, 2026-12-30). The clock's time zone tells the country; nothing is asked of any server.
  const mexico = /^(Mexico\/.+|America\/(Mexico_City|Cancun|Merida|Monterrey|Matamoros|Chihuahua|Ciudad_Juarez|Ojinaga|Mazatlan|Bahia_Banderas|Hermosillo|Tijuana|Ensenada|Santa_Isabel))$/
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || ''
  speak(mexico.test(zone) || (!zone.includes('/') && /^es-MX$/i.test(navigator.language || '')) ? 'es-MX' : 'en')

  // Which store? iPads call themselves Macs but have a touch screen. Safari on iPhone and iPad draws Apple's own banner (meta tag), so no second one there.
  const ua = navigator.userAgent, touch = navigator.maxTouchPoints > 1
  const apple = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && touch)
  const safari = apple && /Version\/[\d.]+.*Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPT\//.test(ua)
  const shop = /Android/.test(ua) ? 'google_play' : apple ? (safari ? '' : 'app_store') : /Macintosh/.test(ua) ? 'mac' : ''
  const banner = $('banner'), link = shop && banner.dataset[shop.replace(/_(.)/, (_, c) => c.toUpperCase())]
  if (link) {
    banner.querySelector('.shop').href = link
    banner.classList.add('on')
    banner.querySelector('button').onclick = () => banner.classList.remove('on')
  }

  // The demo: a piñata lights up and fills; a tap calms it, and the first that fills up bursts and ends the round.
  const board = $('board'), over = $('over'), cells = []
  let score = 0, best = 0, time = 0, wait = 0, last = 0, playing = false
  for (let i = 0; i < 12; i++) {
    const b = document.createElement('button')
    b.type = 'button'
    b.setAttribute('aria-label', 'Piñata ' + (i + 1))
    b.innerHTML = '<img src="pinata.webp" alt="" draggable="false">'
    b.onpointerdown = () => tap(i)
    b.onkeydown = e => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) tap(i) }
    board.append(b)
    cells.push({ b, fill: -1 })
  }
  const tap = i => {
    const c = cells[i]
    if (!playing || c.fill < 0) return
    c.fill = -1
    c.b.className = 'hit'
    setTimeout(() => { if (c.b.className === 'hit') c.b.className = '' }, 160)
    $('score').textContent = ++score
  }
  const start = () => {
    for (const c of cells) { c.fill = -1; c.b.className = '' }
    score = time = 0; wait = .5; last = 0; playing = true; over.hidden = true
    $('score').textContent = 0
    requestAnimationFrame(frame)
  }
  const end = c => {
    playing = false
    c.b.className = 'gone'
    best = Math.max(best, score)
    $('best').textContent = best
    for (const n of document.querySelectorAll('.points')) n.textContent = score
    setTimeout(() => { $('hello').hidden = true; $('again').hidden = false; over.hidden = false }, 700)
  }
  const frame = now => {
    if (!playing) return
    const step = last ? Math.min((now - last) / 1000, .1) : 0
    last = now; time += step; wait -= step
    if (wait <= 0) {
      const idle = cells.filter(c => c.fill < 0)
      if (idle.length) { const c = idle[Math.floor(Math.random() * idle.length)]; c.fill = 0; c.b.className = 'lit' }
      wait = 1 / (1.2 + time / 25)
    }
    for (const c of cells) if (c.fill >= 0) {
      c.fill += step / 1.8
      c.b.style.setProperty('--f', Math.min(c.fill, 1).toFixed(3))
      c.b.style.setProperty('--r', (Math.sin(now / 30) * 9 * c.fill * c.fill).toFixed(1))
      if (c.fill >= 1) return end(c)
    }
    requestAnimationFrame(frame)
  }
  for (const b of document.querySelectorAll('.play')) b.onclick = start
}
