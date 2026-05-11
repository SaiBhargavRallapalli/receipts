// ReceiptForge — generic generator engine
// A page declares its receipt config via window.RF_CONFIG and provides:
//   - a #generator-form (with named inputs matching config.fields)
//   - a #receipt root inside .preview-shell
// We wire up: live preview, currency formatting, PDF download, print, reset.

(function () {
  const cfg = window.RF_CONFIG;
  if (!cfg) return;

  const form = document.getElementById('generator-form');
  const receipt = document.getElementById('receipt');
  const downloadBtn = document.getElementById('download-pdf');
  const printBtn = document.getElementById('print-receipt');
  const resetBtn = document.getElementById('reset-form');

  // ----- Helpers --------------------------------------------------------
  const $ = (sel, root = document) => root.querySelector(sel);

  const fmtCurrency = (val, currency = 'INR') => {
    const n = Number(val || 0);
    try {
      return new Intl.NumberFormat('en-IN', {
        style: 'currency', currency, maximumFractionDigits: 2
      }).format(n);
    } catch (e) {
      return `${currency} ${n.toFixed(2)}`;
    }
  };

  const fmtDate = (d) => {
    if (!d) return '';
    const date = new Date(d);
    if (isNaN(date)) return d;
    return date.toLocaleDateString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric'
    });
  };

  const numberToWords = (num) => {
    // Indian numbering system, integer portion only.
    num = Math.floor(Number(num || 0));
    if (!num) return 'Zero';
    const a = ['','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen'];
    const b = ['','','Twenty','Thirty','Forty','Fifty','Sixty','Seventy','Eighty','Ninety'];
    const inWords = (n) => {
      if (n < 20) return a[n];
      if (n < 100) return b[Math.floor(n/10)] + (n%10 ? ' ' + a[n%10] : '');
      if (n < 1000) return a[Math.floor(n/100)] + ' Hundred' + (n%100 ? ' ' + inWords(n%100) : '');
      return '';
    };
    let out = '';
    const crore = Math.floor(num / 10000000); num %= 10000000;
    const lakh = Math.floor(num / 100000); num %= 100000;
    const thousand = Math.floor(num / 1000); num %= 1000;
    const hundred = num;
    if (crore) out += inWords(crore) + ' Crore ';
    if (lakh) out += inWords(lakh) + ' Lakh ';
    if (thousand) out += inWords(thousand) + ' Thousand ';
    if (hundred) out += inWords(hundred);
    return out.trim();
  };

  const randomReceiptNo = (prefix) => {
    const stamp = Date.now().toString().slice(-6);
    const rnd = Math.floor(Math.random() * 90 + 10);
    return `${prefix}-${stamp}${rnd}`;
  };

  // ----- Collect form values -------------------------------------------
  const readValues = () => {
    const fd = new FormData(form);
    const obj = {};
    for (const [k, v] of fd.entries()) obj[k] = v;
    // checkboxes that may be missing if unchecked
    form.querySelectorAll('input[type="checkbox"]').forEach(c => {
      obj[c.name] = c.checked;
    });
    return obj;
  };

  // ----- Render preview -------------------------------------------------
  const render = () => {
    const v = readValues();

    // Default receipt no if blank
    if (!v.receiptNo) {
      v.receiptNo = randomReceiptNo(cfg.prefix || 'RF');
      const f = form.querySelector('[name="receiptNo"]');
      if (f && !f.value) f.value = v.receiptNo;
    }

    // Build item list if applicable
    let items = [];
    if (cfg.itemized) {
      const names = form.querySelectorAll('[name="itemName[]"]');
      const qtys = form.querySelectorAll('[name="itemQty[]"]');
      const rates = form.querySelectorAll('[name="itemRate[]"]');
      names.forEach((n, i) => {
        const name = n.value.trim();
        const qty = Number(qtys[i]?.value || 0);
        const rate = Number(rates[i]?.value || 0);
        if (name || qty || rate) {
          items.push({ name, qty, rate, amount: qty * rate });
        }
      });
    }

    // Compute totals
    let subtotal = 0;
    if (cfg.itemized) {
      subtotal = items.reduce((s, it) => s + it.amount, 0);
    } else {
      subtotal = Number(v.amount || 0);
    }
    const taxPct = Number(v.taxPct || 0);
    const taxAmt = +(subtotal * taxPct / 100).toFixed(2);
    const discount = Number(v.discount || 0);
    const grand = Math.max(0, +(subtotal + taxAmt - discount).toFixed(2));

    const currency = v.currency || cfg.defaultCurrency || 'INR';

    // Render
    receipt.innerHTML = cfg.template({
      v, items, subtotal, taxAmt, taxPct, discount, grand, currency,
      fmtCurrency: (n) => fmtCurrency(n, currency),
      fmtDate, numberToWords,
    });
  };

  // ----- Add/remove item rows -----------------------------------------
  const itemList = document.getElementById('item-list');
  if (itemList) {
    document.getElementById('add-item')?.addEventListener('click', () => {
      const row = document.createElement('div');
      row.className = 'item-row';
      row.innerHTML = `
        <input type="text" name="itemName[]" placeholder="Description" />
        <input type="number" name="itemQty[]" placeholder="Qty" min="0" step="any" />
        <input type="number" name="itemRate[]" placeholder="Rate" min="0" step="any" />
        <button type="button" class="btn btn-ghost btn-sm" aria-label="Remove row">✕</button>
      `;
      itemList.appendChild(row);
      row.querySelector('button').addEventListener('click', () => { row.remove(); render(); });
      row.querySelectorAll('input').forEach(i => i.addEventListener('input', render));
    });
    // Wire existing rows
    itemList.querySelectorAll('.item-row button').forEach(btn => {
      btn.addEventListener('click', () => { btn.closest('.item-row').remove(); render(); });
    });
  }

  // Live updates
  form.addEventListener('input', render);
  form.addEventListener('change', render);

  // Reset
  resetBtn?.addEventListener('click', () => {
    setTimeout(() => {
      form.querySelector('[name="receiptNo"]').value = '';
      render();
    }, 0);
  });

  // Print
  printBtn?.addEventListener('click', () => window.print());

  // PDF
  downloadBtn?.addEventListener('click', async () => {
    if (!window.html2canvas || !window.jspdf) {
      alert('PDF libraries are still loading — please try again.');
      return;
    }
    downloadBtn.disabled = true;
    const original = downloadBtn.textContent;
    downloadBtn.textContent = 'Preparing PDF…';
    try {
      const canvas = await html2canvas(receipt, { scale: 2, backgroundColor: '#ffffff', useCORS: true });
      const img = canvas.toDataURL('image/png');
      const { jsPDF } = window.jspdf;
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();
      const margin = 36;
      const imgW = pageW - margin * 2;
      const imgH = (canvas.height * imgW) / canvas.width;
      let position = margin;
      let remaining = imgH;
      if (imgH <= pageH - margin * 2) {
        pdf.addImage(img, 'PNG', margin, margin, imgW, imgH);
      } else {
        // Multi-page support
        let y = 0;
        while (remaining > 0) {
          pdf.addImage(img, 'PNG', margin, margin - y, imgW, imgH);
          remaining -= (pageH - margin * 2);
          y += (pageH - margin * 2);
          if (remaining > 0) pdf.addPage();
        }
      }
      const filename = `${cfg.filename || 'receipt'}-${Date.now()}.pdf`;
      pdf.save(filename);
    } catch (err) {
      console.error(err);
      alert('Could not generate PDF. Please try again.');
    } finally {
      downloadBtn.disabled = false;
      downloadBtn.textContent = original;
    }
  });

  // Initial render
  render();
})();
