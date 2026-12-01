// Exports the whole page as a single-page PDF that looks exactly like the site.
// The page is rendered at a fixed desktop width (so the two-column layout is kept
// regardless of the visitor's screen), rasterized with html2canvas, and placed on
// one A4-wide PDF page whose height matches the content. Links stay clickable.
(function () {
  var CAPTURE_WIDTH = 1200; // px, Bootstrap "xl" layout
  var PAGE_WIDTH_MM = 210;  // A4 width
  var SCALE = 2;            // render resolution multiplier
  var FILE_NAME = 'Murilo_Mendonca_CV.pdf';

  function collectLinks(doc) {
    var origin = doc.documentElement.getBoundingClientRect();
    return Array.prototype.map.call(doc.querySelectorAll('a[href]'), function (a) {
      var r = a.getBoundingClientRect();
      return { url: a.href, x: r.left - origin.left, y: r.top - origin.top, w: r.width, h: r.height };
    }).filter(function (l) { return l.w > 0 && l.h > 0; });
  }

  async function exportPdf(button) {
    var label = button.innerHTML;
    var scrollX = window.scrollX;
    var scrollY = window.scrollY;
    var links = [];

    button.disabled = true;
    button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> <span>Generating…</span>';

    try {
      if (document.fonts && document.fonts.ready) await document.fonts.ready;
      window.scrollTo(0, 0);

      var canvas = await html2canvas(document.body, {
        scale: SCALE,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
        windowWidth: CAPTURE_WIDTH,
        scrollX: 0,
        scrollY: 0,
        onclone: function (doc) { links = collectLinks(doc); }
      });

      var cssWidth = canvas.width / SCALE;
      var mmPerPx = PAGE_WIDTH_MM / cssWidth;
      var pageHeight = (canvas.height / SCALE) * mmPerPx;

      var pdf = new window.jspdf.jsPDF({
        orientation: pageHeight >= PAGE_WIDTH_MM ? 'portrait' : 'landscape',
        unit: 'mm',
        format: [PAGE_WIDTH_MM, pageHeight],
        compress: true
      });

      pdf.addImage(canvas.toDataURL('image/jpeg', 0.95), 'JPEG', 0, 0, PAGE_WIDTH_MM, pageHeight);
      links.forEach(function (l) {
        pdf.link(l.x * mmPerPx, l.y * mmPerPx, l.w * mmPerPx, l.h * mmPerPx, { url: l.url });
      });
      pdf.setProperties({ title: 'Murilo Menezes Mendonça - CV', author: 'Murilo Menezes Mendonça' });
      pdf.save(FILE_NAME);
    } catch (err) {
      console.error('PDF export failed', err);
      alert('Sorry, the PDF could not be generated.');
    } finally {
      window.scrollTo(scrollX, scrollY);
      button.disabled = false;
      button.innerHTML = label;
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    var button = document.getElementById('export-pdf');
    if (button) button.addEventListener('click', function () { exportPdf(button); });
  });
})();
