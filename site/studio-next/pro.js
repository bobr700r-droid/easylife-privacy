// /pro/<obor>/: živá ukázka = vzorový web vykreslený na šířku počítače (1280 px) a zmenšený do okna; na úzkém displeji v plné šířce (mobilní rozložení).
(function () {
  document.querySelectorAll('[data-pro-frame]').forEach(function (box) {
    var f = box.querySelector('iframe');
    function fit() {
      var w = box.clientWidth, base = w < 560 ? w : Math.max(1280, w);
      f.style.width = base + 'px';
      box.style.setProperty('--s', Math.min(1, w / base).toFixed(4));
    }
    box.classList.add('js');
    fit();
    if ('ResizeObserver' in window) new ResizeObserver(fit).observe(box); else window.addEventListener('resize', fit);
  });
})();
