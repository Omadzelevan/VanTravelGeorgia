(() => {
  let theme
  try { theme = localStorage.getItem('vtg-theme') } catch { /* storage unavailable */ }
  const dark = theme ? theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches
  document.documentElement.dataset.theme = dark ? 'dark' : 'light'
})()
