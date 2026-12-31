// The file of a page brings its first screen drawn, to show before the code of the site arrives.
// This runs before that first paint and hides it where the page is going to open differently from its file.
(function () {
  var page = window.location
  var options = page.search.slice(1).split('&').filter(function (part) {
    return part && !/^(utm_\w+|gclid|gbraid|wbraid|fbclid|msclkid)=/.test(part)
  })
  var arrival = window.performance && performance.getEntriesByType ? performance.getEntriesByType('navigation')[0] : null
  var root = document.documentElement
  var remembered, noticeRead
  try {
    remembered = localStorage.getItem('statvs-language')
    noticeRead = localStorage.getItem('cookie_consent')
  } catch { /* This browser keeps nothing. */ }
  var differs = options.length > 0 || page.hash.length > 1
    // The browser goes back to where the visitor was on the page.
    || (arrival && (arrival.type === 'reload' || arrival.type === 'back_forward'))
    || (remembered === 'pt' && !/^\/(en|pt)(\/|$)/.test(page.pathname))
  root.classList.add(differs ? 'no-opening' : 'with-opening')
  if (noticeRead) root.classList.add('notice-read')
  // The room of the notice, before the first paint (as src/components/ConsentNotice.jsx measures it later). A frame
  // only comes when the styles have arrived, so the height is the final one; while the file still arrives it looks again.
  else if (!differs) (function measure() {
    requestAnimationFrame(function () {
      var notice = document.querySelector('#opening .cookie-banner')
      if (notice) root.style.setProperty('--notice', notice.offsetHeight + 'px')
      if (document.readyState === 'loading') measure()
    })
  })()

  // The drawn screen looks like the site and nothing in it answers. If the file that starts the site does not
  // arrive, one reload brings the names of a new publication (as src/utils/reloadOnce.js), and then a message.
  window.addEventListener('error', function (event) {
    if (!event.target || event.target.tagName !== 'SCRIPT' || event.target.type !== 'module') return
    try {
      if (navigator.onLine !== false && Date.now() - Number(sessionStorage.getItem('statvs-chunk-reload') || 0) > 60000) {
        sessionStorage.setItem('statvs-chunk-reload', String(Date.now()))
        page.reload()
        return
      }
    } catch { /* Without storage a reload could repeat for ever. */ }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', explain)
    else explain()
  }, true)
  // A line that stopped gives no error. If the site still comes after this, it takes the place of the message.
  if (!differs) setTimeout(function () {
    if (!document.getElementById('opening')) return
    if (document.getElementById('root').hasChildNodes()) root.classList.add('no-opening')
    else explain()
  }, 30000)

  function explain() {
    var pt = !/^\/en(\/|$)/.test(page.pathname) && (/^\/pt(\/|$)/.test(page.pathname) || remembered === 'pt')
    root.classList.add('no-opening')
    // The words of src/components/PageErrorBoundary.jsx.
    document.getElementById('root').innerHTML = '<main class="not-found-page"><span class="terrace-eyebrow">STATVS</span><h1 class="ff" role="alert">'
      + (pt ? 'Não foi possível carregar esta página' : 'This page could not be loaded') + '</h1><div class="not-found-actions"><button type="button" class="cb cg">'
      + (pt ? 'Recarregar a página' : 'Reload the page') + '</button></div></main>'
    document.querySelector('#root button').addEventListener('click', function () { page.reload() })
  }

  if (differs || !window.requestAnimationFrame) return
  // The row of categories opens on the one of the page, as src/components/catalogue/CategoryRail.jsx leaves it.
  // The first frame waits for the styles, so the row already has its size here.
  requestAnimationFrame(function place() {
    var opening = document.getElementById('opening')
    // The whole of it is here once something comes after it.
    if (document.readyState === 'loading' && !(opening && opening.nextElementSibling)) { requestAnimationFrame(place); return }
    if (!opening) return
    opening.querySelectorAll('nav [aria-current="page"]').forEach(function (active) {
      var row = active.closest('nav')
      if (row.scrollWidth <= row.clientWidth) return
      var item = active.getBoundingClientRect()
      var bounds = row.getBoundingClientRect()
      if (item.left < bounds.left || item.right > bounds.right) row.scrollLeft += item.left - bounds.left - (bounds.width - item.width) / 2
    })
  })
})()
