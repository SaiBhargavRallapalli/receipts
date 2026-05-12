// ReceiptForge — generic generator engine (v2)
// A page declares its receipt config via window.RF_CONFIG and provides:
//   - a #generator-form (with named inputs matching config fields)
//   - a #receipt root inside .preview-shell
//   - optional #template-tabs container that we populate with one button per template
//
// Config shape:
// window.RF_CONFIG = {
//   prefix: 'RR', filename: 'rent-receipt', defaultCurrency: 'INR',
//   itemized: false,                 // when true, expects [name="itemName[]"] etc.
//   templates: [
//     { name: 'Modern',  style: '',         render: (ctx) => `…html…` },
//     { name: 'Thermal', style: 'thermal',  render: (ctx) => `…text/html…` },
//     { name: 'Classic', style: 'classic',  render: (ctx) => `…html…` },
//   ]
// };
// (For backwards compatibility, a single `template: fn` is also accepted.)

(function () {
  const cfg = window.RF_CONFIG;
  if (!cfg) return;

  // Normalise templates
  if (!cfg.templates && typeof cfg.template === 'function') {
    cfg.templates = [{ name: 'Default', style: '', render: cfg.template }];
  }
  if (!cfg.templates || !cfg.templates.length) return;
  let activeIdx = 0;

  const form = document.getElementById('generator-form');
  const receipt = document.getElementById('receipt');
  const downloadBtn = document.getElementById('download-pdf');
  const printBtn = document.getElementById('print-receipt');
  const resetBtn = document.getElementById('reset-form');
  const tabHost = document.getElementById('template-tabs');

  // ----- Helpers -------------------------------------------------------
  const fmtCurrency = (val, currency = 'INR') => {
    const n = Number(val || 0);
    try {
      return new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en-US', {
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
    return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  const numberToWords = (num) => {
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
    if (crore) out += inWords(crore) + ' Crore ';
    if (lakh) out += inWords(lakh) + ' Lakh ';
    if (thousand) out += inWords(thousand) + ' Thousand ';
    if (num) out += inWords(num);
    return out.trim();
  };

  const randomReceiptNo = (prefix) =>
    `${prefix}-${Date.now().toString().slice(-6)}${Math.floor(Math.random()*90+10)}`;

  // ----- Logo upload (data URL) ---------------------------------------
  let logoDataUrl = '';
  const logoInput = form.querySelector('input[type="file"][name="logo"]');
  if (logoInput) {
    logoInput.addEventListener('change', (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f) { logoDataUrl = ''; render(); return; }
      const reader = new FileReader();
      reader.onload = () => { logoDataUrl = reader.result; render(); };
      reader.readAsDataURL(f);
    });
  }
  const clearLogoBtn = form.querySelector('[data-action="clear-logo"]');
  if (clearLogoBtn) {
    clearLogoBtn.addEventListener('click', () => {
      logoDataUrl = '';
      if (logoInput) logoInput.value = '';
      const urlField = form.querySelector('input[name="logoUrl"]');
      if (urlField) urlField.value = '';
      render();
    });
  }

  // ----- Optional toggles (show/hide a section by data-toggle="<name>") ----
  form.querySelectorAll('input[type="checkbox"][data-toggle]').forEach(cb => {
    const target = form.querySelector(`[data-toggle-target="${cb.dataset.toggle}"]`);
    const sync = () => {
      if (target) target.hidden = !cb.checked;
    };
    cb.addEventListener('change', () => { sync(); render(); });
    sync();
  });

  // ----- Form value collection ----------------------------------------
  const readValues = () => {
    const fd = new FormData(form);
    const obj = {};
    for (const [k, v] of fd.entries()) {
      if (k.endsWith('[]')) continue;            // handled below
      if (k === 'logo') continue;                // file handled separately
      obj[k] = v;
    }
    form.querySelectorAll('input[type="checkbox"]:not([data-toggle])').forEach(c => {
      obj[c.name] = c.checked;
    });
    return obj;
  };

  // ----- Render --------------------------------------------------------
  const render = () => {
    const v = readValues();
    if (!v.receiptNo) {
      v.receiptNo = randomReceiptNo(cfg.prefix || 'RF');
      const f = form.querySelector('[name="receiptNo"]');
      if (f && !f.value) f.value = v.receiptNo;
    }

    // Inject logo: file upload wins, otherwise external URL
    v.logoUrl = logoDataUrl || (v.logoUrl || '');

    // Itemised tables
    let items = [];
    if (cfg.itemized) {
      const names = form.querySelectorAll('[name="itemName[]"]');
      const qtys  = form.querySelectorAll('[name="itemQty[]"]');
      const rates = form.querySelectorAll('[name="itemRate[]"]');
      names.forEach((n, i) => {
        const name = (n.value || '').trim();
        const qty  = Number(qtys[i]?.value || 0);
        const rate = Number(rates[i]?.value || 0);
        if (name || qty || rate) items.push({ name, qty, rate, amount: qty * rate });
      });
    }

    let subtotal = cfg.itemized
      ? items.reduce((s, it) => s + it.amount, 0)
      : Number(v.amount || 0);
    const taxPct = Number(v.taxPct || 0);
    const taxAmt = +(subtotal * taxPct / 100).toFixed(2);
    const discount = Number(v.discount || 0);
    const grand = Math.max(0, +(subtotal + taxAmt - discount).toFixed(2));
    const currency = v.currency || cfg.defaultCurrency || 'INR';

    const tpl = cfg.templates[activeIdx] || cfg.templates[0];

    // Apply style class to receipt root
    receipt.className = 'receipt' + (tpl.style ? ' ' + tpl.style : '');

    receipt.innerHTML = tpl.render({
      v, items, subtotal, taxAmt, taxPct, discount, grand, currency,
      fmtCurrency: (n) => fmtCurrency(n, currency),
      fmtDate, numberToWords,
    });
  };

  // ----- Template tabs -------------------------------------------------
  if (tabHost && cfg.templates.length > 1) {
    tabHost.innerHTML = '';
    cfg.templates.forEach((t, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tpl-tab' + (i === activeIdx ? ' active' : '');
      btn.textContent = t.name || `Template ${i+1}`;
      btn.addEventListener('click', () => {
        activeIdx = i;
        tabHost.querySelectorAll('.tpl-tab').forEach((b, j) => {
          b.classList.toggle('active', j === activeIdx);
        });
        render();
      });
      tabHost.appendChild(btn);
    });
  }

  // ----- Items add/remove ---------------------------------------------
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
    itemList.querySelectorAll('.item-row button').forEach(btn => {
      btn.addEventListener('click', () => { btn.closest('.item-row').remove(); render(); });
    });
  }

  form.addEventListener('input', render);
  form.addEventListener('change', render);
  resetBtn?.addEventListener('click', () => setTimeout(() => {
    logoDataUrl = '';
    form.querySelector('[name="receiptNo"]').value = '';
    render();
  }, 0));
  printBtn?.addEventListener('click', () => window.print());

  // ----- PDF download --------------------------------------------------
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
      if (imgH <= pageH - margin * 2) {
        pdf.addImage(img, 'PNG', margin, margin, imgW, imgH);
      } else {
        let remaining = imgH, y = 0;
        while (remaining > 0) {
          pdf.addImage(img, 'PNG', margin, margin - y, imgW, imgH);
          remaining -= (pageH - margin * 2);
          y += (pageH - margin * 2);
          if (remaining > 0) pdf.addPage();
        }
      }
      pdf.save(`${cfg.filename || 'receipt'}-${Date.now()}.pdf`);
    } catch (err) {
      console.error(err);
      alert('Could not generate PDF. Please try again.');
    } finally {
      downloadBtn.disabled = false;
      downloadBtn.textContent = original;
    }
  });

  render();
})();
