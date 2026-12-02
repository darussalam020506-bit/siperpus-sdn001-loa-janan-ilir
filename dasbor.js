/* dasbor.js - mengisi halaman dari window.HASIL_SM (dibuat oleh analisis/main.py) */
(function () {
  'use strict';
  var U = window.U, G = window.GRAFIK, H = window.HASIL_SM;

  if (!H) {
    document.getElementById('belum-ada-data').hidden = false;
    return;
  }
  document.getElementById('isi').hidden = false;

  var MODEL = [
    { nama: 'Ensemble', judul: 'Ensemble (soft voting)', warna: 'var(--s1)' },
    { nama: 'Naïve Bayes', judul: 'Naïve Bayes', warna: 'var(--s2)' },
    { nama: 'C4.5', judul: 'Decision Tree C4.5', warna: 'var(--s3)' }
  ];

  function el(tag, kelas, teks) {
    var e = document.createElement(tag);
    if (kelas) e.className = kelas;
    if (teks != null) e.textContent = teks;
    return e;
  }
  function sel(tr, teks, kelas) { var td = el('td', kelas, teks); tr.appendChild(td); return td; }
  function chip(level) { return el('span', 'chip lv-' + level, level); }
  function warnaPeluang(p) { return p >= U.TINGGI ? 'var(--tinggi)' : p >= U.SEDANG ? 'var(--sedang)' : 'var(--rendah)'; }
  function selPeluang(tr, p) {
    var td = sel(tr, null, 'kanan'), w = el('div', 'metrik'), bar = el('div', 'bar'), i = el('i');
    w.appendChild(el('span', null, U.F.pct(p)));
    i.style.width = Math.max(0, Math.min(1, p)) * 100 + '%';
    i.style.background = warnaPeluang(p);
    bar.appendChild(i); w.appendChild(bar); td.appendChild(w);
  }

  // 1. Angka di dalam teks: <b data-tabel=".." data-kolom=".." data-cari="kolom=nilai" data-fmt="..">
  document.querySelectorAll('[data-tabel]').forEach(function (e) {
    var baris = U.cariBaris(H[e.dataset.tabel] || [], e.dataset.cari);
    var v = baris ? baris[e.dataset.kolom] : null;
    e.textContent = v == null ? '—' : (U.F[e.dataset.fmt] || U.F.teks)(v);
  });
  var rg = H.ringkasan_data[0];
  var periode = U.tanggalPanjang(rg.periode_awal) + ' – ' + U.tanggalPanjang(rg.periode_akhir);
  document.getElementById('periode').textContent = 'data ' + periode;
  document.getElementById('periode-ubin').textContent = periode;
  document.getElementById('dibuat').textContent = H.dibuat;
  document.getElementById('sumber').textContent = H.sumber;

  // 2. Tabel kinerja model
  var tbKinerja = document.getElementById('tabel-kinerja');
  MODEL.forEach(function (m) {
    var r = U.cariBaris(H.kinerja_model, 'model=' + m.nama);
    if (!r) return;
    var tr = el('tr');
    var th = el('th', null, m.judul); th.scope = 'row'; tr.appendChild(th);
    ['akurasi', 'presisi', 'recall', 'f1'].forEach(function (k) {
      var td = sel(tr), w = el('div', 'metrik'), atas = el('span'), bar = el('div', 'bar'), i = el('i');
      atas.appendChild(el('b', 'angka', U.F.d3(r[k])));
      atas.appendChild(el('span', 'sd', ' ± ' + U.F.d3(r['sd_' + k])));
      i.style.width = r[k] * 100 + '%';
      i.style.background = m.warna;
      bar.appendChild(i); w.appendChild(atas); w.appendChild(bar); td.appendChild(w);
    });
    tbKinerja.appendChild(tr);
  });

  // 3. Hipotesis: ensemble harus lebih tinggi pada akurasi DAN F1 dibanding kedua model tunggal
  var e = U.cariBaris(H.kinerja_model, 'model=Ensemble'), nb = U.cariBaris(H.kinerja_model, 'model=Naïve Bayes'), c = U.cariBaris(H.kinerja_model, 'model=C4.5');
  var lolos = e.akurasi > Math.max(nb.akurasi, c.akurasi) && e.f1 > Math.max(nb.f1, c.f1);
  document.getElementById('hipo-ya').hidden = !lolos;
  document.getElementById('hipo-tidak').hidden = lolos;
  document.getElementById('hipotesis').classList.toggle('lolos', lolos);

  // 4. Confusion matrix
  var wadahCm = document.getElementById('confusion-matrix');
  MODEL.forEach(function (m) {
    var r = U.cariBaris(H.kinerja_model, 'model=' + m.nama);
    var kartu = el('div', 'kartu cm'), bungkus = el('div', 'tabel'), t = el('table');
    kartu.appendChild(el('h3', null, m.judul));
    t.setAttribute('aria-label', 'Confusion matrix ' + m.judul);
    t.innerHTML = '<thead><tr><th></th><th>Prediksi terlambat</th><th>Prediksi tepat</th></tr></thead>';
    var tb = el('tbody');
    [['Aktual terlambat', ['tp', 'benar'], ['fn', 'salah']], ['Aktual tepat', ['fp', 'salah'], ['tn', 'benar']]].forEach(function (b) {
      var tr = el('tr'), th = el('th', null, b[0]); th.scope = 'row'; tr.appendChild(th);
      [b[1], b[2]].forEach(function (s) {
        var td = sel(tr, null, s[1]);
        td.appendChild(el('b', null, U.F.int(r[s[0]])));
        td.appendChild(el('small', null, s[0].toUpperCase()));
      });
      tb.appendChild(tr);
    });
    t.appendChild(tb); bungkus.appendChild(t); kartu.appendChild(bungkus); wadahCm.appendChild(kartu);
  });

  // 5. Hasil per fold
  var tbFold = document.getElementById('tabel-fold');
  H.kinerja_per_fold.forEach(function (r) {
    var tr = el('tr');
    sel(tr, r.model); sel(tr, r.fold, 'kanan');
    ['akurasi', 'presisi', 'recall', 'f1'].forEach(function (k) { sel(tr, U.F.d3(r[k]), 'kanan'); });
    ['tp', 'fp', 'fn', 'tn'].forEach(function (k) { sel(tr, U.F.int(r[k]), 'kanan'); });
    tbFold.appendChild(tr);
  });

  // 6. Aturan C4.5
  var tbAturan = document.getElementById('tabel-aturan');
  H.aturan_c45.forEach(function (r) {
    var tr = el('tr');
    sel(tr, r.no_aturan);
    var td = sel(tr), w = el('div', 'kondisi');
    String(r.kondisi).split(' DAN ').forEach(function (k) { w.appendChild(el('span', null, k)); });
    td.appendChild(w);
    selPeluang(tr, r.peluang_terlambat);
    sel(tr, U.F.int(r.transaksi), 'kanan');
    sel(tr).appendChild(chip(r.level));
    tbAturan.appendChild(tr);
  });

  // 7. Penanda risiko + filter level
  var tbRisiko = document.getElementById('tabel-risiko'), filter = document.getElementById('filter-level'), pilihan = 'Semua';
  function isiRisiko() {
    tbRisiko.replaceChildren();
    H.penanda_risiko_aktif.filter(function (r) { return pilihan === 'Semua' || r.level === pilihan; }).forEach(function (r) {
      var tr = el('tr');
      sel(tr, r.no_trx); sel(tr, r.kode_anggota); sel(tr, r.kelas);
      var td = sel(tr, r.judul); td.appendChild(el('div', 'kecil', r.seri + ' · ' + r.kode_buku));
      sel(tr, U.tanggal(r.batas_kembali)); sel(tr, r.lama_pinjam); sel(tr, r.riwayat_terlambat);
      selPeluang(tr, r.peluang_terlambat);
      sel(tr).appendChild(chip(r.level));
      tbRisiko.appendChild(tr);
    });
  }
  ['Semua', 'Tinggi', 'Sedang', 'Rendah'].forEach(function (lv) {
    var n = lv === 'Semua' ? H.penanda_risiko_aktif.length : H.penanda_risiko_aktif.filter(function (r) { return r.level === lv; }).length;
    var b = el('button', null, lv + ' (' + n + ')');
    b.type = 'button';
    b.setAttribute('aria-pressed', String(lv === pilihan));
    b.addEventListener('click', function () {
      pilihan = lv;
      filter.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      isiRisiko();
    });
    filter.appendChild(b);
  });
  isiRisiko();

  // 8. Grafik (digambar ulang saat ukuran jendela berubah)
  function gambar() {
    G.bulanan(document.getElementById('grafik-bulanan'), H.transaksi_bulanan);
    document.querySelectorAll('[data-atribut]').forEach(function (w) {
      var baris = H.keterlambatan_per_atribut.filter(function (r) { return r.atribut === w.dataset.atribut; })
        .sort(function (a, b) { return a.urutan - b.urutan; });
      G.atribut(w, baris, rg.persen_terlambat);
    });
    G.gainRatio(document.getElementById('grafik-gain'), H.gain_ratio_atribut);
  }
  gambar();
  var jeda, lebarTerakhir = window.innerWidth;
  window.addEventListener('resize', function () {
    if (window.innerWidth === lebarTerakhir) return;
    lebarTerakhir = window.innerWidth;
    clearTimeout(jeda);
    jeda = setTimeout(gambar, 150);
  });

  // 9. Cetak laporan (pilih "Simpan sebagai PDF" di jendela cetak)
  document.getElementById('cetak').addEventListener('click', function () {
    document.querySelectorAll('details').forEach(function (d) { d.open = true; });
    window.print();
  });

  // 10. Tema terang/gelap (pilihan disimpan di browser ini)
  var tombol = document.getElementById('ganti-tema'), KUNCI = 'dasbor-sm-tema';
  function gelapSekarang() {
    var t = document.documentElement.dataset.theme;
    return t ? t === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
  }
  function pasangTema(t) {
    if (t) document.documentElement.dataset.theme = t;
    tombol.textContent = gelapSekarang() ? 'Tema terang' : 'Tema gelap';
  }
  try { pasangTema(localStorage.getItem(KUNCI)); } catch (x) { pasangTema(null); }
  tombol.addEventListener('click', function () {
    var t = gelapSekarang() ? 'light' : 'dark';
    pasangTema(t);
    try { localStorage.setItem(KUNCI, t); } catch (x) { /* abaikan */ }
  });
})();
