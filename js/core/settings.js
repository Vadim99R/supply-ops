class Settings {
  static load() {
    try {
      const raw = localStorage.getItem('supplyOpsConfig')
      if (!raw) return {}
      return JSON.parse(raw)
    } catch(e) {
      console.warn('Config parse error', e)
      return {}
    }
  }
  static save(cfg) {
    localStorage.setItem('supplyOpsConfig', JSON.stringify(cfg))
  }
  static clear() {
    localStorage.removeItem('supplyOpsConfig')
  }
}
document.addEventListener('DOMContentLoaded', () => {
  const cfg = Settings.load()
  const apiKey = document.getElementById('apiKey')
  const analyticsId = document.getElementById('analyticsId')
  const packagesId = document.getElementById('packagesId')
  apiKey.value = cfg.apiKey || ''
  analyticsId.value = cfg.analyticsId || ''
  packagesId.value = cfg.packagesId || ''
  document.getElementById('saveBtn').onclick = () => {
    Settings.save({
      apiKey: apiKey.value.trim(),
      analyticsId: analyticsId.value.trim(),
      packagesId: packagesId.value.trim(),
    })
    document.getElementById('status').textContent = 'Сохранено.'
  }
  document.getElementById('clearBtn').onclick = () => {
    Settings.clear()
    apiKey.value = analyticsId.value = packagesId.value = ''
    document.getElementById('status').textContent = 'Сброшено.'
  }
})
