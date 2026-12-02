/* util.js - fungsi bantu: format angka Indonesia, pencarian baris, elemen SVG, tooltip */
(function () {
  'use strict';

  var BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  var BULAN_PANJANG = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

  function angka(v, desimal) {
    return Number(v).toLocaleString('id-ID', { minimumFractionDigits: desimal, maximumFractionDigits: desimal });
  }

  var FORMAT = {
    int: function (v) { return angka(v, 0); },
    d1: function (v) { return angka(v, 1); },
    d3: function (v) { return angka(v, 3); },
    pct: function (v) { return angka(v * 100, 0) + '%'; },
    pct1: function (v) { return angka(v, 1) + '%'; },
    teks: function (v) { return String(v); }
  };

  // "model=Ensemble" -> baris pertama yang kolom model-nya "Ensemble"
  function cariBaris(baris, syarat) {
    if (!syarat) return baris[0] || null;
    var i = syarat.indexOf('=');
    var kolom = syarat.slice(0, i), nilai = syarat.slice(i + 1);
    for (var k = 0; k < baris.length; k++) if (String(baris[k][kolom]) === nilai) return baris[k];
    return null;
  }

  function tanggal(iso) {
    if (!iso) return '–';
    var p = String(iso).split('-');
    return p[2] + '/' + p[1] + '/' + p[0];
  }

  function tanggalPanjang(iso) {
    var p = String(iso).split('-');
    return +p[2] + ' ' + BULAN[+p[1] - 1] + ' ' + p[0];
  }

  // Membuat elemen SVG: svg('rect', {x: 1, y: 2}, induk)
  function svg(nama, attr, induk) {
    var el = document.createElementNS('http://www.w3.org/2000/svg', nama);
    for (var k in attr) if (attr[k] != null) el.setAttribute(k, attr[k]);
    if (induk) induk.appendChild(el);
    return el;
  }

  function teksSvg(isi, attr, induk) {
    var t = svg('text', attr, induk);
    t.textContent = isi;
    return t;
  }

  // Lebar teks (piksel) untuk menyiapkan ruang label grafik
  var kanvas = document.createElement('canvas').getContext('2d');
  function lebarTeks(teks) {
    kanvas.font = '12px ' + getComputedStyle(document.body).fontFamily;
    return kanvas.measureText(teks).width;
  }

  // Tooltip di dalam wadah grafik
  function tooltip(wadah) {
    var tip = document.createElement('div');
    tip.className = 'tip';
    tip.hidden = true;
    wadah.appendChild(tip);
    return {
      tampil: function (ev, baris) {
        tip.replaceChildren();
        baris.forEach(function (b) { var d = document.createElement('div'); d.textContent = b; tip.appendChild(d); });
        tip.hidden = false;
        var kotak = wadah.getBoundingClientRect();
        var x = ev.clientX - kotak.left + 12, y = ev.clientY - kotak.top + 12;
        if (x + 250 > kotak.width) x = Math.max(0, ev.clientX - kotak.left - 262);
        tip.style.left = x + 'px';
        tip.style.top = y + 'px';
      },
      sembunyi: function () { tip.hidden = true; }
    };
  }

  function warna(nama) {
    return getComputedStyle(document.documentElement).getPropertyValue(nama).trim();
  }

  window.U = {
    BULAN: BULAN, BULAN_PANJANG: BULAN_PANJANG, F: FORMAT, cariBaris: cariBaris, tanggal: tanggal,
    tanggalPanjang: tanggalPanjang, svg: svg, teksSvg: teksSvg, lebarTeks: lebarTeks, tooltip: tooltip, warna: warna,
    TINGGI: 0.6, SEDANG: 0.45
  };
})();
