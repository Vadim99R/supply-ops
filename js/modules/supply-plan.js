// План поставок — базовый распределитель по складам
class SupplyPlanModule {
  constructor(){
    this.cfg = Settings.load()
    this.sheetNameInput = document.getElementById('sheetName')
    this.sheetNameInput.value = 'Поставка 1ИП'
    this.status = document.getElementById('status')
    document.getElementById('loadBtn').onclick = () => this.load()
    document.getElementById('demoBtn').onclick = () => this.demo()
  }

  async load(){
    try{
      if(!this.cfg.packagesId){
        this.status.textContent = 'Укажите ID таблицы Поставка в Настройках.'
        return
      }
      const svc = new SheetService({apiKey: this.cfg.apiKey, spreadsheetId: this.cfg.packagesId})
      const rows = await svc.fetchValues(this.sheetNameInput.value || 'Поставка 1ИП')
      const data = this.mapRows(rows)
      const plan = this.distribute(data)
      this.render(plan)
      this.status.textContent = `Планов строк: ${plan.length}.`
    }catch(e){
      console.error(e)
      this.status.textContent = `Ошибка: ${e.message}`
    }
  }

  demo(){
    const rows = [
      ['Позиция','WB','Склад','Кол-во','Срок приемки (дн.)'],
      ['Лосины 8978 74-80','123','Котовск',120,3],
      ['Лосины 8978 80-86','124','Екатеринбург',60,5],
      ['Колготки 3шт 92-98','125','Новосемейкино',80,4],
    ]
    const data = this.mapRows(rows)
    const plan = this.distribute(data)
    this.render(plan)
    this.status.textContent = 'DEMO-данные загружены.'
  }

  mapRows(rows){
    const header = rows[0] || []
    const idx = (name)=> header.findIndex(h => (h||'').toString().toLowerCase().includes(name.toLowerCase()))
    const col = { pos: idx('позиция'), wh: idx('склад'), qty: idx('кол-во') }
    const out = []
    for(let i=1;i<rows.length;i++){
      const r = rows[i]; if(!r) continue
      out.push({pos: r[col.pos]||`Позиция ${i}`, wh: r[col.wh]||'Котовск', qty: +(r[col.qty]||0)})
    }
    return out
  }

  distribute(items){
    // Базовая логика: если склад не указан — распределить по 4 складам по доле 40/25/20/15
    const WH = ['Котовск','Новосемейкино','Краснодар/Невинномысск','Екатеринбург']
    const shares = [0.4,0.25,0.2,0.15]
    const plan = []
    items.forEach(it => {
      if(it.wh){
        plan.push({shipment:'S-1', wh: it.wh, pos: it.pos, qty: it.qty})
      } else {
        shares.forEach((s, i) => {
          const qty = Math.floor(it.qty * s)
          if(qty>0) plan.push({shipment:'S-1', wh: WH[i], pos: it.pos, qty})
        })
      }
    })
    return plan
  }

  render(plan){
    const tb = document.querySelector('#planTable tbody')
    tb.innerHTML = ''
    plan.forEach(p => {
      const tr = document.createElement('tr')
      tr.innerHTML = `<td>${p.shipment}</td><td>${p.wh}</td><td>${p.pos}</td><td>${p.qty}</td>`
      tb.appendChild(tr)
    })
  }
}
document.addEventListener('DOMContentLoaded', () => new SupplyPlanModule())
