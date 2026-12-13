(function () {
  var btn = document.querySelector('.menu-btn'), nav = document.getElementById('site-nav');
  if (btn && nav) btn.addEventListener('click', function () {
    var open = nav.classList.toggle('open'); btn.setAttribute('aria-expanded', open);
  });
  var items = document.querySelectorAll('.gallery button');
  if (!items.length) return;
  var box = document.createElement('div');
  box.className = 'lightbox'; box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
  box.innerHTML = '<button type="button" aria-label="Close">&times;</button><img alt=""><p></p>';
  document.body.appendChild(box);
  var img = box.querySelector('img'), cap = box.querySelector('p'), last;
  function close() { box.hidden = true; if (last) last.focus(); }
  items.forEach(function (b) {
    b.addEventListener('click', function () {
      last = b; img.src = b.dataset.full; img.alt = b.dataset.cap; cap.textContent = b.dataset.cap;
      box.hidden = false; box.querySelector('button').focus();
    });
  });
  box.addEventListener('click', function (e) { if (e.target !== img) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !box.hidden) close(); });
})();
