// План упаковки — минимальная реализация с возможностью расширения
class PackagingModule {
  constructor(){
    this.cfg = Settings.load()
    this.sheetNameInput = document.getElementById('sheetName')
    this.sheetNameInput.value = '1ИП'
    this.status = document.getElementById('status')
    document.getElementById('loadBtn').onclick = () => this.load()
    document.getElementById('demoBtn').onclick = () => this.demo()
  }

  async load(){
    try{
      if(!this.cfg.analyticsId){
        this.status.textContent = 'Укажите ID таблицы в Настройках.'
        return
      }
      const svc = new SheetService({apiKey: this.cfg.apiKey, spreadsheetId: this.cfg.analyticsId})
      const rows = await svc.fetchValues(this.sheetNameInput.value || '1ИП')
      const data = this.mapRows(rows)
      this.render(data)
      this.status.textContent = `Загружено: ${data.length} строк.`
    }catch(e){
      console.error(e)
      this.status.textContent = `Ошибка: ${e.message}`
    }
  }

  demo(){
    const sample = [
      ['WB', 'Артикул', 'Остаток_WB', 'Средн_в_день', 'Готовые', 'Неготовые', 'V_на_4_5', 'W_на_2', 'L_дней_хватит'],
      ['123', 'Лосины 8978 белые 74-80', 50, 5, 20, 100, 80, 40, 10],
      ['124', 'Лосины 8978 белые 80-86', 12, 3, 10, 30, 60, 30, 4],
      ['125', 'Колготки 3шт 8978 92-98', 0, 2, 6, 20, 40, 20, 0],
    ]
    const data = this.mapRows(sample)
    this.render(data)
    this.status.textContent = 'DEMO-данные загружены.'
  }

  mapRows(rows){
    // находит индексы основных полей по заголовкам (гибко к порядку столбцов)
    const header = rows[0] || []
    const idx = (name)=> header.findIndex(h => (h||'').toString().toLowerCase().includes(name.toLowerCase()))
    const col = {
      wb: idx('wb'),
      name: idx('артикул'),
      wbStock: idx('остаток'),
      daily: Math.max(idx('средн'), idx('в_день')),
      ready: idx('готовые'),
      notReady: Math.max(idx('неготовые'), idx('не готов')),
      needV: idx('v_на_4_5'),
      needW: idx('w_на_2'),
      days: idx('дней_хватит')
    }
    const out = []
    for(let i=1;i<rows.length;i++){
      const r = rows[i]
      if(!r || !r.length) continue
      const name = r[col.name] || `Позиция ${i}`
      const wbStock = +(r[col.wbStock] || 0)
      const daily = +(r[col.daily] || 0)
      const ready = +(r[col.ready] || 0)
      const notReady = +(r[col.notReady] || 0)
      const need2w = +(r[col.needW] || 0)
      const need45w = +(r[col.needV] || 0)
      const toPack2w = Math.max(0, need2w - (wbStock + ready))
      const toPack45w = Math.max(0, need45w - (wbStock + ready + toPack2w))
      out.push({
        name, wbStock, daily, ready, notReady, need2w, need45w,
        toPack: Math.min(notReady, toPack2w + toPack45w)
      })
    }
    return out
  }

  render(data){
    const tb = document.querySelector('#dataTable tbody')
    tb.innerHTML = ''
    let kItems = 0, kPack = 0, kReady = 0, kNot = 0
    data.forEach(row => {
      kItems++
      kPack += row.toPack
      kReady += row.ready
      kNot += row.notReady

      const tr = document.createElement('tr')
      tr.innerHTML = `
        <td>${row.name}</td>
        <td>${row.wbStock}</td>
        <td>${row.daily}</td>
        <td>${row.ready}</td>
        <td>${row.notReady}</td>
        <td>${row.need2w}</td>
        <td>${row.need45w}</td>
        <td><strong>${row.toPack}</strong></td>
        <td><input type="checkbox" /></td>
      `
      tb.appendChild(tr)
    })
    document.getElementById('kpiItems').textContent = kItems
    document.getElementById('kpiToPack').textContent = kPack
    document.getElementById('kpiReady').textContent = kReady
    document.getElementById('kpiNotReady').textContent = kNot
  }
}

document.addEventListener('DOMContentLoaded', () => new PackagingModule())
