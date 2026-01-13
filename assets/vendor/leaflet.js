/* Leaflet loader (CDN) */
(function(){
  if(window.L) return;
  var css=document.createElement('link');
  css.rel='stylesheet';
  css.href='https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
  css.crossOrigin='anonymous';
  document.head.appendChild(css);

  var s=document.createElement('script');
  s.src='https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
  s.crossOrigin='anonymous';
  document.head.appendChild(s);
})();
