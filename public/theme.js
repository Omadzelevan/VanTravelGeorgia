(() => {
  let theme
  try { theme = localStorage.getItem('vtg-theme') } catch { /* storage unavailable */ }
  const dark = theme ? theme === 'dark' : true
  document.documentElement.dataset.theme = dark ? 'dark' : 'light'
})()
