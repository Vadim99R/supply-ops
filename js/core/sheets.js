// js/core/sheets.js
// Универсальный клиент: Google Sheets API (при наличии apiKey) или публичный CSV.
class SheetService {
  constructor({ apiKey, spreadsheetId }) {
    this.apiKey = apiKey || null;
    this.spreadsheetId = spreadsheetId;
    this.base = 'https://docs.google.com/spreadsheets/d/';
  }

  async fetchCsv(sheetName) {
    const url = `${this.base}${this.spreadsheetId}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(sheetName)}`;
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const text = await res.text();
    return this.csvToArray(text);
  }

  async fetchValues(sheetName, range = 'A:ZZ') {
    if (!this.apiKey) return this.fetchCsv(sheetName);
    const url = `https://sheets.googleapis.com/v4/spreadsheets/${this.spreadsheetId}/values/${encodeURIComponent(sheetName)}!${range}?key=${this.apiKey}`;
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) throw new Error(`API HTTP ${res.status}`);
    const data = await res.json();
    return data.values || [];
  }

  // Простой CSV-парсер с поддержкой кавычек и экранированных кавычек.
  csvToArray(text) {
    const rows = [];
    let row = [];
    let val = '';
    let inQuotes = false;

    for (let i = 0; i < text.length; i++) {
      const c = text[i];

      if (c === '"') {
        if (inQuotes && text[i + 1] === '"') {
          val += '"'; // экранированная кавычка
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (c === ',' && !inQuotes) {
        row.push(val); val = '';
      } else if ((c === '\n' || c === '\r') && !inQuotes) {
        if (val !== '' || row.length) row.push(val);
        if (row.length) rows.push(row);
        row = []; val = '';
      } else {
        val += c;
      }
    }

    if (val !== '' || row.length) {
      row.push(val);
      rows.push(row);
    }
    return rows;
  }
}
