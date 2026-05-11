// ReceiptForge — header/footer partials
// Injects shared chrome into pages that include this script.
(function () {
  const headerHtml = `
    <header class="site-header">
      <div class="container header-inner">
        <a href="/" class="brand" aria-label="ReceiptForge home">
          <img src="/assets/img/logo.svg" alt="ReceiptForge" />
        </a>
        <button class="menu-toggle" aria-label="Toggle menu" aria-expanded="false">
          <span></span><span></span><span></span>
        </button>
        <nav class="nav" aria-label="Primary">
          <a href="/">Home</a>
          <a href="/#tools">Tools</a>
          <a href="/#how">How it works</a>
          <a href="/pages/about.html">About</a>
          <a href="/pages/contact.html">Contact</a>
          <a class="cta" href="/#tools">Generate a Receipt</a>
        </nav>
      </div>
    </header>
  `;

  const footerHtml = `
    <footer class="site-footer">
      <div class="container">
        <div class="footer-grid">
          <div class="footer-brand">
            <a href="/" class="brand"><img src="/assets/img/logo.svg" alt="ReceiptForge" /></a>
            <p>Free, private, instant receipts, bills and invoices. Built by <a href="https://devbench.co.in" style="color:#fff;text-decoration:underline">DevBench</a>.</p>
          </div>
          <div>
            <h4>Generators</h4>
            <ul>
              <li><a href="/tools/rent-receipt.html">Rent Receipt</a></li>
              <li><a href="/tools/fuel-bill.html">Fuel Bill</a></li>
              <li><a href="/tools/driver-salary-slip.html">Driver Salary Slip</a></li>
              <li><a href="/tools/lta-receipt.html">LTA Receipt</a></li>
              <li><a href="/tools/internet-invoice.html">Internet Invoice</a></li>
            </ul>
          </div>
          <div>
            <h4>More tools</h4>
            <ul>
              <li><a href="/tools/book-invoice.html">Book Invoice</a></li>
              <li><a href="/tools/helper-bill.html">Helper Bill</a></li>
              <li><a href="/tools/restaurant-bill.html">Restaurant Bill</a></li>
              <li><a href="/tools/delivery-invoice.html">Delivery Invoice</a></li>
            </ul>
          </div>
          <div>
            <h4>Company</h4>
            <ul>
              <li><a href="/pages/about.html">About</a></li>
              <li><a href="/pages/contact.html">Contact</a></li>
              <li><a href="/pages/privacy.html">Privacy Policy</a></li>
              <li><a href="/pages/terms.html">Terms &amp; Conditions</a></li>
              <li><a href="/pages/cookies.html">Cookie Policy</a></li>
              <li><a href="/pages/disclaimer.html">Disclaimer</a></li>
            </ul>
          </div>
        </div>
        <div class="footer-bottom">
          <span>© <span data-year>${new Date().getFullYear()}</span> ReceiptForge. All rights reserved.</span>
          <div class="socials" aria-label="Social links">
            <a href="#" aria-label="Twitter">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M22 5.8c-.7.3-1.5.6-2.3.7.8-.5 1.5-1.3 1.8-2.2-.8.5-1.7.8-2.6 1A4.1 4.1 0 0 0 12 9.1c0 .3 0 .6.1.9-3.4-.2-6.4-1.8-8.4-4.3-.4.6-.6 1.4-.6 2.2 0 1.4.7 2.7 1.8 3.4-.7 0-1.3-.2-1.9-.5v.1c0 2 1.4 3.7 3.3 4.1-.3.1-.7.1-1.1.1-.3 0-.5 0-.8-.1.5 1.7 2.1 2.9 4 2.9A8.2 8.2 0 0 1 2 19.5 11.6 11.6 0 0 0 8.3 21c7.5 0 11.7-6.2 11.7-11.7v-.5c.8-.6 1.5-1.3 2-2.1z"/></svg>
            </a>
            <a href="#" aria-label="LinkedIn">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M20.4 3H3.6A.6.6 0 0 0 3 3.6v16.8c0 .3.3.6.6.6h16.8c.3 0 .6-.3.6-.6V3.6c0-.3-.3-.6-.6-.6zM8.3 18.3H5.7V9.7h2.6v8.6zM7 8.6a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm11.3 9.7h-2.6v-4.2c0-1 0-2.3-1.4-2.3s-1.6 1.1-1.6 2.2v4.3H10.1V9.7h2.5v1.2c.4-.6 1.2-1.4 2.6-1.4 2.8 0 3.3 1.8 3.3 4.2v4.6z"/></svg>
            </a>
            <a href="#" aria-label="GitHub">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 .5A11.5 11.5 0 0 0 .5 12a11.5 11.5 0 0 0 7.9 10.9c.6.1.8-.2.8-.6v-2c-3.2.7-3.9-1.5-3.9-1.5-.5-1.3-1.3-1.7-1.3-1.7-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1.1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.6-.3-5.3-1.3-5.3-5.7 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.3 1.2a11 11 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.6 1.6.2 2.8.1 3.1.8.8 1.2 1.8 1.2 3.1 0 4.4-2.7 5.4-5.3 5.7.4.4.8 1.1.8 2.2v3.2c0 .3.2.7.8.6A11.5 11.5 0 0 0 23.5 12 11.5 11.5 0 0 0 12 .5z"/></svg>
            </a>
          </div>
        </div>
      </div>
    </footer>
  `;

  const headerSlot = document.getElementById('rf-header');
  const footerSlot = document.getElementById('rf-footer');
  if (headerSlot) headerSlot.outerHTML = headerHtml;
  if (footerSlot) footerSlot.outerHTML = footerHtml;

  // Re-bind nav toggle (since main.js may run before injection)
  document.addEventListener('DOMContentLoaded', () => {});
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav');
  if (toggle && nav) toggle.addEventListener('click', () => nav.classList.toggle('open'));
})();
