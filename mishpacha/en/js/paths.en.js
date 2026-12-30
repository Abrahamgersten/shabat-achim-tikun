/* English build (en_build/build.py). Do not edit. Paths in window.FAMILY to the shared asset folders. */
(function () {
  var C = window.FAMILY, SHARED = ["fun", "logo", "sound", "photostyles", "bg", "img", "video"];
  function fix(o) {
    Object.keys(o).forEach(function (k) {
      var v = o[k];
      if (typeof v === 'string') { var m = /^assets\/([a-z]+)\//.exec(v); if (m && SHARED.indexOf(m[1]) >= 0) o[k] = '../' + v; }
      else if (v && typeof v === 'object') fix(v);
    });
  }
  fix(C);
  C.inviteVideo.on = false;
})();
