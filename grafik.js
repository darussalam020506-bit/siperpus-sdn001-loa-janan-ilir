/* grafik.js - tiga jenis grafik SVG tanpa pustaka luar:
   1. bulanan   : batang bertumpuk per bulan (tepat waktu, terlambat, masih dipinjam)
   2. atribut   : batang mendatar persentase terlambat per nilai atribut + garis rata-rata
   3. gainRatio : batang mendatar gain ratio setiap atribut */
(function () {
  'use strict';
  var U = window.U;

  function skalaAtas(maks) {
    // langkah garis bantu yang "bulat": 1, 2, 5, 10, 20, ...
    var kasar = maks / 4, pangkat = Math.pow(10, Math.floor(Math.log10(kasar)));
    var langkah = [1, 2, 5, 10].map(function (k) { return k * pangkat; }).find(function (k) { return k >= kasar; });
    return { langkah: langkah, atas: Math.ceil(maks / langkah) * langkah };
  }

  function bulanan(el, baris) {
    el.replaceChildren();
    var W = Math.max(300, el.clientWidth), H = 260, m = { t: 22, r: 6, b: 26, l: 34 };
    var maks = Math.max.apply(null, baris.map(function (r) { return r.transaksi; })) * 1.1;
    var s = skalaAtas(maks);
    var y = function (v) { return H - m.b - (v / s.atas) * (H - m.t - m.b); };
    var langkahX = (W - m.l - m.r) / baris.length, lebar = langkahX * 0.66;

    var root = U.svg('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': 'Grafik batang bertumpuk jumlah transaksi per bulan menurut status pengembalian' }, el);
    for (var v = 0; v <= s.atas; v += s.langkah) {
      U.svg('line', { x1: m.l, x2: W - m.r, y1: y(v), y2: y(v), class: 'garis-grid' }, root);
      U.teksSvg(U.F.int(v), { x: m.l - 6, y: y(v) + 4, 'text-anchor': 'end' }, root);
    }
    var tip = U.tooltip(el);
    var bagian = [['tepat_waktu', 'var(--s1)'], ['terlambat', 'var(--s2)'], ['masih_dipinjam', 'var(--abu)']];

    baris.forEach(function (r, i) {
      var x = m.l + i * langkahX + (langkahX - lebar) / 2, dasar = 0;
      bagian.forEach(function (b) {
        var n = r[b[0]];
        if (!n) return;
        var y1 = y(dasar + n), tinggi = Math.max(0, y(dasar) - y1 - 2);
        U.svg('rect', { x: x, y: y1, width: lebar, height: tinggi, rx: 2, style: 'fill:' + b[1] }, root);
        dasar += n;
      });
      U.teksSvg(U.F.int(r.transaksi), { x: x + lebar / 2, y: y(r.transaksi) - 6, 'text-anchor': 'middle', class: 'nilai' }, root);
      var bln = r.bulan.split('-');
      U.teksSvg(U.BULAN[+bln[1] - 1], { x: x + lebar / 2, y: H - 8, 'text-anchor': 'middle' }, root);

      var area = U.svg('rect', { x: m.l + i * langkahX, y: m.t, width: langkahX, height: H - m.t - m.b, fill: 'transparent' }, root);
      area.addEventListener('mousemove', function (ev) {
        var isi = [U.BULAN_PANJANG[+bln[1] - 1] + ' ' + bln[0], U.F.int(r.transaksi) + ' transaksi',
          U.F.int(r.tepat_waktu) + ' tepat waktu', U.F.int(r.terlambat) + ' terlambat (' + U.F.pct1(r.persen_terlambat) + ' dari yang kembali)'];
        if (r.masih_dipinjam) isi.push(U.F.int(r.masih_dipinjam) + ' masih dipinjam');
        tip.tampil(ev, isi);
      });
      area.addEventListener('mouseleave', tip.sembunyi);
    });
  }

  function atribut(el, baris, rata) {
    el.replaceChildren();
    var W = Math.max(260, el.clientWidth), tinggiBaris = 30, atas = 22, bawah = 6;
    var H = atas + baris.length * tinggiBaris + bawah;
    var lebarLabel = Math.min(W * 0.46, Math.max.apply(null, baris.map(function (r) { return U.lebarTeks(r.nilai); })));
    var x0 = lebarLabel + 10, x1 = W - 96;
    var maks = Math.max(rata, Math.max.apply(null, baris.map(function (r) { return r.persen_terlambat; }))) * 1.05;
    var x = function (v) { return x0 + (v / maks) * (x1 - x0); };

    var root = U.svg('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': 'Persentase terlambat menurut ' + el.dataset.atribut.toLowerCase() }, el);
    var tip = U.tooltip(el);
    baris.forEach(function (r, i) {
      var yc = atas + i * tinggiBaris + tinggiBaris / 2, p = r.persen_terlambat;
      var label = U.teksSvg(r.nilai, { x: lebarLabel, y: yc + 4, 'text-anchor': 'end' }, root);
      if (U.lebarTeks(r.nilai) > lebarLabel) { label.textContent = r.nilai.slice(0, Math.floor(r.nilai.length * lebarLabel / U.lebarTeks(r.nilai)) - 1) + '…'; }
      U.svg('rect', { x: x0, y: yc - 8, width: Math.max(2, x(p) - x0), height: 16, rx: 3, style: 'fill:' + (p > rata ? 'var(--s2)' : 'var(--s1)') }, root);
      U.teksSvg(U.F.pct1(p) + ' (' + r.terlambat + '/' + r.transaksi + ')', { x: x(p) + 6, y: yc + 4, class: 'nilai' }, root);
      var area = U.svg('rect', { x: 0, y: yc - tinggiBaris / 2, width: W, height: tinggiBaris, fill: 'transparent' }, root);
      area.addEventListener('mousemove', function (ev) {
        tip.tampil(ev, [r.nilai, U.F.int(r.terlambat) + ' terlambat dari ' + U.F.int(r.transaksi) + ' transaksi', U.F.pct1(p) + ' terlambat (rata-rata ' + U.F.pct1(rata) + ')']);
      });
      area.addEventListener('mouseleave', tip.sembunyi);
    });
    U.svg('line', { x1: x(rata), x2: x(rata), y1: atas - 4, y2: H - bawah, class: 'garis-ref' }, root);
    U.teksSvg('rata-rata ' + U.F.pct1(rata), { x: x(rata), y: atas - 8, 'text-anchor': 'middle' }, root);
  }

  function gainRatio(el, baris) {
    el.replaceChildren();
    baris = baris.slice().sort(function (a, b) { return b.gain_ratio - a.gain_ratio; });
    var W = Math.max(260, el.clientWidth), tinggiBaris = 34, H = baris.length * tinggiBaris + 6;
    var lebarLabel = Math.max.apply(null, baris.map(function (r) { return U.lebarTeks(r.atribut); }));
    var x0 = lebarLabel + 10, x1 = W - 60, maks = baris[0].gain_ratio;
    var x = function (v) { return x0 + (v / maks) * (x1 - x0); };

    var root = U.svg('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': 'Gain ratio setiap atribut' }, el);
    var tip = U.tooltip(el);
    baris.forEach(function (r, i) {
      var yc = i * tinggiBaris + tinggiBaris / 2 + 3;
      U.teksSvg(r.atribut, { x: lebarLabel, y: yc + 4, 'text-anchor': 'end' }, root);
      U.svg('rect', { x: x0, y: yc - 9, width: Math.max(2, x(r.gain_ratio) - x0), height: 18, rx: 3, style: 'fill:' + (i === 0 ? 'var(--s1)' : 'var(--abu)') }, root);
      U.teksSvg(U.F.d3(r.gain_ratio), { x: x(r.gain_ratio) + 6, y: yc + 4, class: 'nilai' }, root);
      var area = U.svg('rect', { x: 0, y: yc - tinggiBaris / 2, width: W, height: tinggiBaris, fill: 'transparent' }, root);
      area.addEventListener('mousemove', function (ev) {
        tip.tampil(ev, [r.atribut, 'Gain ratio ' + U.F.d3(r.gain_ratio), 'Information gain ' + U.F.d3(r.information_gain)]);
      });
      area.addEventListener('mouseleave', tip.sembunyi);
    });
  }

  window.GRAFIK = { bulanan: bulanan, atribut: atribut, gainRatio: gainRatio };
})();
