/* Litaspjöld: smellur afritar HEX-gildið og merkir spjaldið í tvær sekúndur */
(function () {
  "use strict";
  [].forEach.call(document.querySelectorAll(".mk-litur"), function (b) {
    var timi;
    b.addEventListener("click", function () {
      var merkja = function () {
        b.classList.add("afritad");
        clearTimeout(timi);
        timi = setTimeout(function () { b.classList.remove("afritad"); }, 2000);
      };
      if (navigator.clipboard) navigator.clipboard.writeText(b.getAttribute("data-hex")).then(merkja, merkja); else merkja();
    });
  });
})();
