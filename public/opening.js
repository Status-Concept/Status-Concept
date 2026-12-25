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
  if (differs) root.classList.add('no-opening')
  if (noticeRead) root.classList.add('notice-read')
})()
