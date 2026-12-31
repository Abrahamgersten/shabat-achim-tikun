/* School build (school_build/build.py). Do not edit. config.js holds page-relative paths (assets/bg/...);
   from the school area the pictures are in the family site, one folder over. */
(function () {
  var C = window.FAMILY, UP = "../mishpacha/";
  function fix(o) {
    Object.keys(o).forEach(function (k) {
      var v = o[k];
      if (typeof v === 'string') { if (/^assets\/[a-z]+\//.test(v)) o[k] = UP + v; }
      else if (v && typeof v === 'object') fix(v);
    });
  }
  fix(C);
})();
