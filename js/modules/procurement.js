document.addEventListener('DOMContentLoaded', () => {
  const btn = document.getElementById('demoBtn')
  const tb = document.querySelector('#prTable tbody')
  const status = document.getElementById('status')
  btn.onclick = () => {
    const items = [
      {sku:'8978 74-80', vendor:'Factory CN A', need: 1200, status:'RFQ'},
      {sku:'8978 80-86', vendor:'Factory CN A', need: 800, status:'Ordered'},
      {sku:'3шт 92-98', vendor:'Factory CN B', need: 600, status:'Planned'},
    ]
    tb.innerHTML = ''
    items.forEach(x => {
      const tr = document.createElement('tr')
      tr.innerHTML = `<td>${x.sku}</td><td>${x.vendor}</td><td>${x.need}</td><td>${x.status}</td>`
      tb.appendChild(tr)
    })
    status.textContent = 'DEMO-данные загружены.'
  }
})
