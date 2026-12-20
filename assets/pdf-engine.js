/**
 * Vector PDF Engine (jsPDF 2.5.1 + autoTable 3.8.2)
 * Mendukung Kop Surat & Logo Drive bebas CORS melalui backend proxy getAssetDataUrl
 */
(function (global) {
  'use strict';

  var assetCache = {};

  function toPdfSafeText(val) {
    if (val === null || val === undefined) return '-';
    return String(val)
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/[\u201C\u201D]/g, '"')
      .replace(/[\u2013\u2014]/g, '-')
      .replace(/[^\x20-\x7E\xA0-\xFF\n]/g, ' ')
      .trim() || '-';
  }

  async function fetchAssetBase64(fileIdOrUrl) {
    if (!fileIdOrUrl) return null;
    if (String(fileIdOrUrl).indexOf('data:image/') === 0) return fileIdOrUrl;
    if (assetCache[fileIdOrUrl]) return assetCache[fileIdOrUrl];
    try {
      var res = await global.AppCore.apiCall('getAssetDataUrl', { fileId: fileIdOrUrl }, { method: 'GET', timeoutMs: 18000 });
      if (res && res.ok && res.dataUrl) {
        assetCache[fileIdOrUrl] = res.dataUrl;
        return res.dataUrl;
      }
    } catch (e) {}
    return null;
  }

  function detectImageFormat(dataUrl) {
    if (!dataUrl) return 'JPEG';
    if (dataUrl.indexOf('image/png') !== -1) return 'PNG';
    return 'JPEG';
  }

  async function drawKopSurat(doc, settings) {
    var cfg = global.APP_CONFIG || {};
    var kopId = (settings && (settings.kopFileId || settings.KOP_FILE_ID)) || cfg.DEFAULT_KOP_ID;
    var logoId = (settings && (settings.logoFileId || settings.LOGO_FILE_ID)) || cfg.DEFAULT_LOGO_ID;
    var pageW = doc.internal.pageSize.getWidth();

    var kopData = await fetchAssetBase64(kopId);
    if (kopData) {
      try {
        var fmtKop = detectImageFormat(kopData);
        var propsKop = typeof doc.getImageProperties === 'function' ? doc.getImageProperties(kopData) : null;
        var natWKop = (propsKop && propsKop.width) ? propsKop.width : 1200;
        var natHKop = (propsKop && propsKop.height) ? propsKop.height : 240;
        var maxWKop = Math.min(pageW - 28, 182);
        var maxHKop = 30;
        var scaleKop = Math.min(maxWKop / natWKop, maxHKop / natHKop);
        var drawWKop = natWKop * scaleKop;
        var drawHKop = natHKop * scaleKop;
        var drawXKop = (pageW - drawWKop) / 2;
        doc.addImage(kopData, fmtKop, drawXKop, 10, drawWKop, drawHKop, undefined, 'FAST');
        var lineY = 10 + drawHKop + 2.5;
        doc.setDrawColor(15, 118, 110);
        doc.setLineWidth(0.6);
        doc.line(14, lineY, pageW - 14, lineY);
        return lineY + 5;
      } catch (e) {}
    }

    var logoData = await fetchAssetBase64(logoId);
    if (logoData) {
      try {
        doc.addImage(logoData, detectImageFormat(logoData), 14, 12, 20, 20, undefined, 'FAST');
      } catch (e) {}
    }

    var namaSekolah = toPdfSafeText((settings && (settings.namaSekolah || settings.NAMA_SEKOLAH)) || cfg.DEFAULT_NAMA_SEKOLAH || 'SMK Negeri FYJ Channel');
    var alamat = toPdfSafeText((settings && (settings.alamatSekolah || settings.ALAMAT_SEKOLAH)) || 'Jl. Pendidikan No. 1');
    var kontak = toPdfSafeText((settings && (settings.teleponEmail || settings.TELEPON_EMAIL)) || '');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(15, 23, 42);
    doc.text(namaSekolah.toUpperCase(), pageW / 2 + 4, 18, { align: 'center' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(71, 85, 105);
    doc.text(alamat, pageW / 2 + 4, 24, { align: 'center' });
    if (kontak && kontak !== '-') {
      doc.text(kontak, pageW / 2 + 4, 29, { align: 'center' });
    }
    doc.setDrawColor(15, 118, 110);
    doc.setLineWidth(0.7);
    doc.line(14, 35, pageW - 14, 35);
    return 41;
  }

  function addFooterPageNumbers(doc) {
    var total = doc.internal.getNumberOfPages();
    var pageW = doc.internal.pageSize.getWidth();
    var pageH = doc.internal.pageSize.getHeight();
    for (var i = 1; i <= total; i++) {
      doc.setPage(i);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139);
      doc.text('Dicetak melalui Sistem Informasi Murid · ' + new Date().toLocaleDateString('id-ID'), 14, pageH - 8);
      doc.text('Halaman ' + i + ' / ' + total, pageW - 14, pageH - 8, { align: 'right' });
    }
  }

  function openPendingPreviewTab(title) {
    try {
      var win = window.open('', '_blank');
      if (win && win.document) {
        win.document.open();
        win.document.write(
          '<!DOCTYPE html><html><head><meta charset="utf-8"><title>' + (title || 'Memuat PDF') + '</title>' +
          '<style>body{margin:0;font-family:system-ui,-apple-system,sans-serif;background:#f8fafc;color:#0f172a;display:flex;align-items:center;justify-content:center;height:100vh;flex-direction:column;gap:12px}' +
          '.sp{width:36px;height:36px;border:4px solid #ccfbf1;border-top-color:#0f766e;border-radius:50%;animation:r .8s linear infinite}@keyframes r{to{transform:rotate(360deg)}}</style></head>' +
          '<body><div class="sp"></div><div style="font-weight:700;font-size:15px">Menyiapkan Dokumen PDF...</div><div style="font-size:12px;color:#64748b">Mengambil kop surat &amp; lampiran foto bukti</div></body></html>'
        );
        win.document.close();
      }
      return win;
    } catch (e) {
      return null;
    }
  }

  function outputPdf(doc, fname, isPreview, previewWin) {
    if (isPreview) {
      try {
        var blobUrl = doc.output('bloburl');
        if (previewWin && !previewWin.closed) {
          previewWin.location.href = blobUrl;
          return fname;
        }
        var win = window.open(blobUrl, '_blank');
        if (!win) {
          doc.save(fname);
          global.AppCore.showToast('Popup preview diblokir browser; file langsung diunduh.', 'warn');
        }
        return fname;
      } catch (e) {
        if (previewWin && !previewWin.closed) { try { previewWin.close(); } catch (err) {} }
        doc.save(fname);
        return fname;
      }
    }
    doc.save(fname);
    return fname;
  }

  /* ==================== 1. PDF BIODATA INDIVIDUAL MURID ==================== */
  async function generateStudentBiodataPdf(bio, settings, localPhotoDataUrl, opts) {
    if (typeof window.jspdf === 'undefined') throw new Error('Library jsPDF belum termuat.');
    var isPreview = !!(opts && opts.preview);
    var previewWin = isPreview ? openPendingPreviewTab('Preview Biodata Murid') : null;
    var jsPDF = window.jspdf.jsPDF;
    var doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    var y = await drawKopSurat(doc, settings);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(15, 23, 42);
    doc.text('FORMULIR BIODATA MURID', 105, y + 2, { align: 'center' });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(71, 85, 105);
    doc.text('Kelas: ' + toPdfSafeText(bio.Kelas) + '  |  Kode Draf/Arsip: ' + toPdfSafeText(bio.KodeDraf || bio.BiodataID), 105, y + 7, { align: 'center' });
    y += 12;

    // Pas Foto box kanan atas
    var photoData = localPhotoDataUrl || null;
    if (!photoData && (bio.PasFotoFileId || bio.PasFotoUrl)) {
      photoData = await fetchAssetBase64(bio.PasFotoFileId || bio.PasFotoUrl);
    }
    doc.setDrawColor(203, 213, 225);
    doc.rect(166, y, 28, 36);
    if (photoData) {
      try {
        doc.addImage(photoData, detectImageFormat(photoData), 167, y + 1, 26, 34, undefined, 'FAST');
      } catch (e) {
        doc.setFontSize(7);
        doc.text('PAS FOTO', 180, y + 19, { align: 'center' });
      }
    } else {
      doc.setFontSize(7.5);
      doc.setTextColor(148, 163, 184);
      doc.text('PAS FOTO', 180, y + 17, { align: 'center' });
      doc.text('3 x 4', 180, y + 22, { align: 'center' });
    }

    var tglLahirFmt = (global.AppCore && global.AppCore.formatDateLongId) ? global.AppCore.formatDateLongId(bio.TanggalLahir) : bio.TanggalLahir;

    // Ringkasan identitas samping pas foto
    doc.autoTable({
      startY: y,
      margin: { left: 14, right: 48 },
      theme: 'plain',
      styles: { fontSize: 8.5, cellPadding: 1.5, textColor: [15, 23, 42] },
      columnStyles: { 0: { fontStyle: 'bold', cellWidth: 42 }, 1: { cellWidth: 'auto' } },
      body: [
        ['Nama Lengkap', ': ' + toPdfSafeText(bio.NamaLengkap)],
        ['Nama Panggilan', ': ' + toPdfSafeText(bio.NamaPanggilan)],
        ['NISN / NIS', ': ' + toPdfSafeText(bio.NISN) + ' / ' + toPdfSafeText(bio.NIS)],
        ['NIK', ': ' + toPdfSafeText(bio.NIK)],
        ['Tempat, Tgl Lahir', ': ' + toPdfSafeText(bio.TempatLahir) + ', ' + toPdfSafeText(tglLahirFmt)],
        ['Jenis Kelamin', ': ' + toPdfSafeText(bio.JenisKelamin)],
        ['No. WhatsApp Aktif', ': ' + toPdfSafeText(bio.NoWA)]
      ]
    });

    y = Math.max(doc.lastAutoTable.finalY + 4, y + 39);

    function sectionTable(title, rows, linkColIdx) {
      doc.autoTable({
        startY: y,
        margin: { left: 14, right: 14 },
        theme: 'grid',
        headStyles: { fillColor: [15, 118, 110], textColor: 255, fontSize: 9, fontStyle: 'bold' },
        styles: { fontSize: 8.3, cellPadding: 2, lineColor: [226, 232, 240], textColor: [15, 23, 42] },
        columnStyles: { 0: { fontStyle: 'bold', cellWidth: 58, fillColor: [248, 250, 252] } },
        head: [[{ content: title, colSpan: 2 }]],
        body: rows.map(function (r) { return [toPdfSafeText(r[0]), toPdfSafeText(r[1])]; }),
        didDrawCell: function (data) {
          if (linkColIdx === 1 && data.section === 'body' && data.column.index === 1) {
            var rawVal = String((rows[data.row.index] && rows[data.row.index][1]) || '').trim();
            if (/^https?:\/\//i.test(rawVal) && typeof doc.link === 'function') {
              doc.link(data.cell.x + 1, data.cell.y + 1, Math.max(10, data.cell.width - 2), Math.max(6, data.cell.height - 2), { url: rawVal });
            }
          }
        }
      });
      y = doc.lastAutoTable.finalY + 4;
    }

    var addrRows = [
      ['Agama', bio.Agama],
      ['Kewarganegaraan', bio.Kewarganegaraan],
      ['Alamat Lengkap', bio.AlamatLengkap]
    ];
    if (bio.AlamatMapUrl) {
      addrRows.push(['Titik Lokasi (Maps)', bio.AlamatMapUrl]);
    }
    addrRows.push(['Kode Pos', bio.KodePos]);

    sectionTable('1. Data Pribadi Lanjutan', addrRows, 1);

    sectionTable('2. Data Orang Tua / Wali', [
      ['Nama Ayah', bio.NamaAyah],
      ['Pekerjaan / Penghasilan Ayah', toPdfSafeText(bio.PekerjaanAyah) + ' (' + toPdfSafeText(bio.PenghasilanAyah) + ')'],
      ['Nama Ibu', bio.NamaIbu],
      ['Pekerjaan / Penghasilan Ibu', toPdfSafeText(bio.PekerjaanIbu) + ' (' + toPdfSafeText(bio.PenghasilanIbu) + ')'],
      ['Nama Wali (Jika Ada)', bio.NamaWali],
      ['Pekerjaan / Penghasilan Wali', bio.NamaWali ? (toPdfSafeText(bio.PekerjaanWali) + ' (' + toPdfSafeText(bio.PenghasilanWali) + ')') : '-'],
      ['No. HP / Telp Aktif Ortu', bio.NoHPOrtu],
      ['Alamat Orang Tua', bio.AlamatOrtu || 'Sama dengan alamat murid'],
      ['Anak Ke / Jml Saudara', 'Anak ke-' + toPdfSafeText(bio.AnakKe) + ' dari ' + toPdfSafeText(bio.JumlahSaudara) + ' bersaudara']
    ]);

    sectionTable('3. Riwayat Pendidikan & Sekolah', [
      ['Sekolah Asal / Sebelumnya', bio.SekolahAsal],
      ['Jurusan / Kompetensi', bio.Jurusan],
      ['Tahun Masuk SMK', bio.TahunMasukSMK]
    ]);

    var bansosText = bio.BansosStatus === 'YA'
      ? ('YA (' + toPdfSafeText(bio.BansosJenis) + ' - No: ' + toPdfSafeText(bio.BansosNomor) + ')')
      : 'TIDAK';

    sectionTable('4. Informasi Tambahan & Kesehatan', [
      ['Golongan Darah', bio.GolonganDarah],
      ['Riwayat Penyakit', bio.RiwayatPenyakit],
      ['Kondisi Kesehatan Khusus', bio.KondisiKhusus],
      ['Jarak Rumah & Transportasi', toPdfSafeText(bio.JarakRumah) + ' | ' + toPdfSafeText(bio.Transportasi)],
      ['Hobi & Cita-cita', toPdfSafeText(bio.Hobi) + ' | ' + toPdfSafeText(bio.CitaCita)],
      ['Keahlian', bio.Keahlian],
      ['Kelebihan', bio.Kelebihan],
      ['Kekurangan', bio.Kekurangan],
      ['Prestasi', bio.Prestasi],
      ['Bantuan Sosial (KIP/KKS/PKH)', bansosText]
    ]);

    if (y > 240) {
      doc.addPage();
      y = 20;
    }
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.text('Murid Yang Bersangkutan,', 135, y + 6);
    if (bio.TtdDataUrl && String(bio.TtdDataUrl).indexOf('data:image/') === 0) {
      try {
        doc.addImage(bio.TtdDataUrl, detectImageFormat(bio.TtdDataUrl), 135, y + 8, 38, 15, undefined, 'FAST');
      } catch (e) {}
    }
    doc.setFont('helvetica', 'bold');
    doc.text(toPdfSafeText(bio.NamaLengkap), 135, y + 27);

    addFooterPageNumbers(doc);
    var fname = 'Biodata_' + toPdfSafeText(bio.Kelas).replace(/\s+/g, '_') + '_' + toPdfSafeText(bio.NamaLengkap).replace(/\s+/g, '_') + '.pdf';
    return outputPdf(doc, fname, isPreview, previewWin);
  }

  /* ==================== 2. PDF REKAP BIODATA ==================== */
  async function generateRekapBiodataPdf(rows, filterInfo, settings) {
    var previewWin = openPendingPreviewTab('Rekap Biodata Murid');
    var jsPDF = window.jspdf.jsPDF;
    var doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
    var y = await drawKopSurat(doc, settings);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('REKAPITULASI BIODATA MURID', 148.5, y + 1, { align: 'center' });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.text(toPdfSafeText(filterInfo || 'Semua Kelas'), 148.5, y + 6, { align: 'center' });

    doc.autoTable({
      startY: y + 10,
      margin: { left: 14, right: 14 },
      theme: 'grid',
      headStyles: { fillColor: [15, 118, 110], textColor: 255, fontSize: 8 },
      styles: { fontSize: 7.6, cellPadding: 1.8 },
      head: [['No', 'Kelas', 'NISN / NIS', 'Nama Lengkap', 'L/P', 'No. WA', 'Sekolah Asal', 'Ortu / No HP', 'Bansos', 'Guru Wali', 'Status']],
      body: rows.map(function (r, idx) {
        return [
          idx + 1,
          toPdfSafeText(r.Kelas),
          toPdfSafeText(r.NISN) + '\n' + toPdfSafeText(r.NIS),
          toPdfSafeText(r.NamaLengkap),
          r.JenisKelamin === 'Perempuan' ? 'P' : 'L',
          toPdfSafeText(r.NoWA),
          toPdfSafeText(r.SekolahAsal),
          toPdfSafeText(r.NamaAyah || r.NamaIbu || r.NamaWali) + '\n' + toPdfSafeText(r.NoHPOrtu),
          r.BansosStatus === 'YA' ? (toPdfSafeText(r.BansosJenis) + ' ' + toPdfSafeText(r.BansosNomor)) : 'TIDAK',
          r.IsGuruWaliMentee ? ('YA' + (r.GuruWaliNama ? ' (' + toPdfSafeText(r.GuruWaliNama) + ')' : '')) : 'TIDAK',
          toPdfSafeText(r.Status)
        ];
      })
    });

    addFooterPageNumbers(doc);
    outputPdf(doc, 'Rekap_Biodata_Murid.pdf', true, previewWin);
  }

  function parseBuktiArray(raw) {
    if (!raw) return [];
    if (Array.isArray(raw)) return raw;
    try {
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  async function drawEvidenceImagesGrid(doc, startY, groups, sectionTitle) {
    var validGroups = (groups || []).filter(function (g) { return g.bukti && g.bukti.length > 0; });
    if (!validGroups.length) return startY;

    var pageW = doc.internal.pageSize.getWidth();
    var pageH = doc.internal.pageSize.getHeight();
    var margin = 14;
    var gap = 6;
    var cols = pageW > 240 ? 4 : 3;
    var cardW = Math.floor((pageW - margin * 2 - gap * (cols - 1)) / cols);
    var imgH = 34;
    var cardH = imgH + 10;

    var y = startY + 8;
    if (y > pageH - 45) {
      doc.addPage();
      y = 18;
    }

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(15, 118, 110);
    doc.text(toPdfSafeText(sectionTitle || 'LAMPIRAN DOKUMENTASI BUKTI FOTO'), margin, y);
    y += 3;
    doc.setDrawColor(15, 118, 110);
    doc.setLineWidth(0.4);
    doc.line(margin, y, pageW - margin, y);
    y += 5;

    // Ambil seluruh gambar bukti secara paralel agar pembuatan PDF jauh lebih cepat
    var allRefs = [];
    validGroups.forEach(function (g) {
      g.bukti.forEach(function (b) {
        var ref = b.fileId || b.url || b.thumbnailUrl;
        if (ref && allRefs.indexOf(ref) === -1) allRefs.push(ref);
      });
    });
    await Promise.all(allRefs.map(function (ref) { return fetchAssetBase64(ref); }));

    for (var gi = 0; gi < validGroups.length; gi++) {
      var g = validGroups[gi];
      if (y > pageH - cardH - 16) {
        doc.addPage();
        y = 18;
      }
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(15, 23, 42);
      doc.text(toPdfSafeText(g.heading), margin, y);
      y += 3;

      var rawGroupDate = g.tanggal || '';
      if (!rawGroupDate && g.heading) {
        var dm = String(g.heading).match(/\d{4}-\d{2}-\d{2}/);
        if (dm) rawGroupDate = dm[0];
      }
      var dateCaption = formatBuktiDateCaption(rawGroupDate);

      var colIdx = 0;
      for (var bi = 0; bi < g.bukti.length; bi++) {
        var b = g.bukti[bi];
        if (colIdx >= cols) {
          colIdx = 0;
          y += cardH + 4;
          if (y > pageH - cardH - 14) {
            doc.addPage();
            y = 18;
          }
        }
        var x = margin + colIdx * (cardW + gap);
        var linkUrl = resolveBuktiUrl(b);
        doc.setDrawColor(linkUrl ? 14 : 203, linkUrl ? 116 : 213, linkUrl ? 144 : 225);
        doc.setFillColor(248, 250, 252);
        doc.rect(x, y, cardW, cardH, 'FD');

        var imgData = await fetchAssetBase64(b.fileId || b.url || b.thumbnailUrl);
        if (imgData && String(imgData).indexOf('data:image/') === 0) {
          try {
            doc.addImage(imgData, detectImageFormat(imgData), x + 1.5, y + 1.5, cardW - 3, imgH - 2, undefined, 'FAST');
          } catch (e) {
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(7);
            doc.setTextColor(100, 116, 139);
            doc.text('Lampiran tidak dapat dirender', x + cardW / 2, y + imgH / 2, { align: 'center' });
          }
        } else if (linkUrl) {
          doc.setFillColor(239, 246, 255);
          doc.rect(x + 2, y + 2, cardW - 4, imgH - 3, 'F');
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(7.6);
          doc.setTextColor(3, 105, 161);
          var ctaLabel = 'Buka Tautan Bukti';
          var ctaY = y + 9;
          doc.text(ctaLabel, x + cardW / 2, ctaY, { align: 'center' });
          var ctaW = doc.getTextWidth(ctaLabel);
          doc.setDrawColor(3, 105, 161);
          doc.setLineWidth(0.28);
          doc.line(x + (cardW - ctaW) / 2, ctaY + 0.9, x + (cardW + ctaW) / 2, ctaY + 0.9);

          doc.setFont('helvetica', 'normal');
          doc.setFontSize(6.3);
          doc.setTextColor(71, 85, 105);
          // Hilangkan skema http/https di teks tampilan agar PDF viewer tidak memotong tautan multi-baris menjadi 404
          var displayUrl = linkUrl.replace(/^https?:\/\//i, '');
          var urlLines = doc.splitTextToSize(toPdfSafeText(displayUrl), cardW - 6);
          doc.text(urlLines.slice(0, 3), x + 3, y + 15.5);
        } else {
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(6.8);
          doc.setTextColor(71, 85, 105);
          var fallbackText = doc.splitTextToSize(toPdfSafeText(b.name || '-'), cardW - 4);
          doc.text(fallbackText.slice(0, 4), x + 2, y + 8);
        }

        if (linkUrl && typeof doc.link === 'function') {
          doc.link(x, y, cardW, cardH, { url: linkUrl });
        }

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.2);
        doc.setTextColor(15, 23, 42);
        var capBase = dateCaption ? ('Bukti ' + dateCaption) : toPdfSafeText(b.name || 'Bukti');
        if (dateCaption && g.bukti.length > 1) capBase += ' (' + (bi + 1) + ')';
        doc.text(toPdfSafeText(capBase).slice(0, 30), x + cardW / 2, y + imgH + 5.5, { align: 'center' });
        colIdx++;
      }
      y += cardH + 6;
    }
    return y;
  }

  function resolveBuktiUrl(b) {
    if (!b) return '';
    var u = String(b.url || '').trim();
    if (/^https?:\/\//i.test(u)) return u;
    var fid = String(b.fileId || '').trim();
    if (fid && !/^https?:/i.test(fid)) return 'https://drive.google.com/file/d/' + fid + '/view';
    return '';
  }

  function formatBuktiDateCaption(raw) {
    var s = String(raw || '').trim().slice(0, 10);
    var m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return toPdfSafeText(s);
    var months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    var mo = parseInt(m[2], 10);
    return Number(m[3]) + ' ' + (months[mo - 1] || m[2]) + ' ' + m[1];
  }

  function drawProportionalImage(doc, imgData, x, y, maxW, maxH, centerX) {
    if (!imgData || String(imgData).indexOf('data:image/') !== 0) return;
    try {
      var fmt = detectImageFormat(imgData);
      var props = typeof doc.getImageProperties === 'function' ? doc.getImageProperties(imgData) : null;
      var natW = (props && props.width) ? props.width : maxW;
      var natH = (props && props.height) ? props.height : maxH;
      var scale = Math.min(maxW / natW, maxH / natH);
      var w = natW * scale;
      var h = natH * scale;
      var drawX = centerX ? (x + Math.max(0, (maxW - w) / 2)) : x;
      var drawY = y + Math.max(0, (maxH - h) / 2);
      doc.addImage(imgData, fmt, drawX, drawY, w, h, undefined, 'FAST');
    } catch (e) {}
  }

  function drawBoldUnderlinedName(doc, text, x, y) {
    var safe = toPdfSafeText(text);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(15, 23, 42);
    doc.text(safe, x, y);
    var tw = doc.getTextWidth(safe);
    doc.setDrawColor(15, 23, 42);
    doc.setLineWidth(0.32);
    doc.line(x, y + 0.9, x + tw, y + 0.9);
  }

  async function drawKepsekAndTeacherSignatures(doc, startY, settings, teacherInfo) {
    var cfg = global.APP_CONFIG || {};
    var pageW = doc.internal.pageSize.getWidth();
    var pageH = doc.internal.pageSize.getHeight();
    var fy = startY + 8;
    if (fy > pageH - 54) {
      doc.addPage();
      fy = 20;
    }

    var leftX = pageW > 240 ? 28 : 20;
    var rightX = pageW > 240 ? 208 : 132;
    var ttdKepsekRef = (settings && (settings.TTD_KEPSEK_FILE_ID || settings.ttdKepsekFileId)) || cfg.DEFAULT_TTD_KEPSEK_ID;
    var kepsekImg = ttdKepsekRef ? await fetchAssetBase64(ttdKepsekRef) : null;

    var tInfo = teacherInfo || {};
    var guruImg = null;
    if (tInfo.ttdDataUrl) {
      if (String(tInfo.ttdDataUrl).indexOf('data:image/') === 0) guruImg = tInfo.ttdDataUrl;
      else guruImg = await fetchAssetBase64(tInfo.ttdDataUrl);
    }

    var namaSekolahRaw = toPdfSafeText((settings && (settings.NAMA_SEKOLAH || settings.namaSekolah)) || '');
    var kepsekTitle = (namaSekolahRaw && namaSekolahRaw !== '-' && namaSekolahRaw.length <= 36)
      ? ('Kepala ' + namaSekolahRaw + ',')
      : 'Kepala Sekolah,';

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(15, 23, 42);
    doc.text('Mengetahui,', leftX, fy);
    doc.text(kepsekTitle, leftX, fy + 4.5);

    doc.text(toPdfSafeText(tInfo.dateText || ('Tanggal: ' + new Date().toLocaleDateString('id-ID'))), rightX, fy);
    doc.text(toPdfSafeText(tInfo.roleLabel || 'Wali Kelas / Guru,'), rightX, fy + 4.5);

    // Stamp & TTD Kepala Sekolah proporsional sesuai ttd-contoh-rapi (lingkaran stempel tidak gepeng)
    if (kepsekImg && String(kepsekImg).indexOf('data:image/') === 0) {
      drawProportionalImage(doc, kepsekImg, Math.max(10, leftX - 8), fy + 5.5, 52, 26);
    }
    if (guruImg && String(guruImg).indexOf('data:image/') === 0) {
      drawProportionalImage(doc, guruImg, rightX, fy + 7, 42, 22);
    }

    var nameY = fy + 33;
    drawBoldUnderlinedName(doc, (settings && settings.KEPALA_SEKOLAH) || 'Kepala Sekolah', leftX, nameY);
    drawBoldUnderlinedName(doc, tInfo.name || 'Wali Kelas / Guru', rightX, nameY);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    doc.setTextColor(51, 65, 85);
    var nipKepsekRaw = settings && settings.NIP_KEPALA_SEKOLAH ? String(settings.NIP_KEPALA_SEKOLAH).trim() : '';
    var nipKepsek = (nipKepsekRaw && nipKepsekRaw !== '-') ? toPdfSafeText(nipKepsekRaw) : '-';
    doc.text('NIP. ' + nipKepsek, leftX, nameY + 4.8);

    var nipGuruRaw = tInfo.nip ? String(tInfo.nip).trim() : '';
    var nipGuru = (nipGuruRaw && nipGuruRaw !== '-') ? toPdfSafeText(nipGuruRaw) : '-';
    doc.text('NIP. ' + nipGuru, rightX, nameY + 4.8);
    return nameY + 10;
  }

  /* ==================== 3. PDF REKAP ABSENSI ==================== */
  async function generateRekapAbsensiPdf(summaryRows, filterInfo, settings, sessions, teacherInfo) {
    var previewWin = openPendingPreviewTab('Rekap Absensi Murid');
    var jsPDF = window.jspdf.jsPDF;
    var doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    var y = await drawKopSurat(doc, settings);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('REKAPITULASI ABSENSI HARIAN MURID', 105, y + 1, { align: 'center' });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.text(toPdfSafeText(filterInfo || 'Semua Periode'), 105, y + 6, { align: 'center' });

    doc.autoTable({
      startY: y + 10,
      margin: { left: 14, right: 14 },
      theme: 'grid',
      headStyles: { fillColor: [15, 118, 110], textColor: 255, fontSize: 8.5 },
      styles: { fontSize: 8, cellPadding: 2 },
      head: [['No', 'Kelas', 'NISN', 'Nama Murid', 'Hadir', 'Sakit', 'Ijin', 'Alpa', 'Total', '% Hadir']],
      body: summaryRows.map(function (r, idx) {
        return [
          idx + 1,
          toPdfSafeText(r.Kelas),
          toPdfSafeText(r.NISN),
          toPdfSafeText(r.NamaMurid),
          r.Hadir || 0,
          r.Sakit || 0,
          r.Ijin || 0,
          r.Alpa || 0,
          r.Total || 0,
          (r.PersenHadir || 0) + '%'
        ];
      })
    });

    var fy = doc.lastAutoTable.finalY + 8;

    if (sessions && sessions.length) {
      if (fy > 240) { doc.addPage(); fy = 18; }
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(15, 23, 42);
      doc.text('RINGKASAN LAPORAN HARIAN', 14, fy);
      doc.autoTable({
        startY: fy + 3,
        margin: { left: 14, right: 14 },
        theme: 'grid',
        headStyles: { fillColor: [15, 118, 110], textColor: 255, fontSize: 8 },
        styles: { fontSize: 7.8, cellPadding: 1.8 },
        head: [['No', 'Tanggal', 'Kelas', 'Wali Kelas', 'Konteks', 'H', 'S', 'I', 'A', 'Tdk Hadir', 'Bukti']],
        body: sessions.map(function (s, idx) {
          var bArr = parseBuktiArray(s.BuktiJson);
          var tdkHadir = (Number(s.TotalSakit) || 0) + (Number(s.TotalIjin) || 0) + (Number(s.TotalAlpa) || 0);
          return [
            idx + 1,
            toPdfSafeText(String(s.Tanggal || '').slice(0, 10)),
            toPdfSafeText(s.Kelas),
            toPdfSafeText(s.WaliKelas),
            toPdfSafeText(s.KonteksKegiatan || 'Sekolah'),
            s.TotalHadir || 0,
            s.TotalSakit || 0,
            s.TotalIjin || 0,
            s.TotalAlpa || 0,
            tdkHadir,
            bArr.length ? (bArr.length + ' foto') : '-'
          ];
        })
      });
      fy = doc.lastAutoTable.finalY + 4;

      var groups = sessions.map(function (s) {
        return {
          tanggal: String(s.Tanggal || '').slice(0, 10),
          heading: toPdfSafeText(String(s.Tanggal || '').slice(0, 10)) + ' | ' + toPdfSafeText(s.Kelas) + ' (' + toPdfSafeText(s.KonteksKegiatan || 'Sekolah') + ')',
          bukti: parseBuktiArray(s.BuktiJson)
        };
      });
      fy = await drawEvidenceImagesGrid(doc, fy, groups, 'LAMPIRAN BUKTI FOTO ABSENSI');
    }

    await drawKepsekAndTeacherSignatures(doc, fy, settings, teacherInfo);

    addFooterPageNumbers(doc);
    outputPdf(doc, 'Rekap_Absensi_Murid.pdf', true, previewWin);
  }

  /* ==================== 3B. PDF LAPORAN ABSENSI HARIAN KHUSUS ==================== */
  async function generateDailyAttendancePdf(session, detailRows, settings, teacherInfo) {
    var previewWin = openPendingPreviewTab('Laporan Absensi Harian');
    var jsPDF = window.jspdf.jsPDF;
    var doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    var y = await drawKopSurat(doc, settings);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(15, 23, 42);
    doc.text('LAPORAN ABSENSI HARIAN MURID', 105, y + 1, { align: 'center' });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.text(
      'Tanggal: ' + toPdfSafeText(String(session.Tanggal || '').slice(0, 10)) +
      '  |  Kelas: ' + toPdfSafeText(session.Kelas) +
      '  |  ' + toPdfSafeText(session.Semester) + ' ' + toPdfSafeText(session.TahunAjaran),
      105, y + 6, { align: 'center' }
    );

    var h = Number(session.TotalHadir) || 0;
    var s = Number(session.TotalSakit) || 0;
    var i = Number(session.TotalIjin) || 0;
    var a = Number(session.TotalAlpa) || 0;
    var tdk = s + i + a;
    var total = h + tdk;
    var pct = total > 0 ? Math.round((h / total) * 100) : 0;

    doc.autoTable({
      startY: y + 10,
      margin: { left: 14, right: 14 },
      theme: 'grid',
      headStyles: { fillColor: [15, 118, 110], textColor: 255, fontSize: 8.5 },
      styles: { fontSize: 8.2, cellPadding: 2, halign: 'center' },
      head: [['Wali Kelas', 'Konteks Kegiatan', 'Total Murid', 'Hadir', 'Sakit', 'Ijin', 'Alpa', 'Tidak Hadir', '% Hadir']],
      body: [[
        toPdfSafeText(session.WaliKelas),
        toPdfSafeText(session.KonteksKegiatan || 'KBM Sekolah'),
        total, h, s, i, a, tdk, pct + '%'
      ]]
    });

    var list = (detailRows || []).slice().sort(function (x, z) {
      return String(x.NamaMurid || '').localeCompare(String(z.NamaMurid || ''));
    });

    doc.autoTable({
      startY: doc.lastAutoTable.finalY + 5,
      margin: { left: 14, right: 14 },
      theme: 'grid',
      headStyles: { fillColor: [15, 118, 110], textColor: 255, fontSize: 8.5 },
      styles: { fontSize: 8, cellPadding: 1.8 },
      head: [['No', 'NISN', 'Nama Murid', 'Status Kehadiran', 'Keterangan']],
      body: list.map(function (r, idx) {
        return [
          idx + 1,
          toPdfSafeText(r.NISN),
          toPdfSafeText(r.NamaMurid),
          toPdfSafeText(r.Status),
          toPdfSafeText(r.Keterangan || '-')
        ];
      })
    });

    var fy = doc.lastAutoTable.finalY + 4;
    var bukti = parseBuktiArray(session.BuktiJson);
    if (bukti.length) {
      fy = await drawEvidenceImagesGrid(doc, fy, [{
        tanggal: String(session.Tanggal || '').slice(0, 10),
        heading: 'Bukti Foto Kehadiran (' + toPdfSafeText(String(session.Tanggal || '').slice(0, 10)) + ' · ' + toPdfSafeText(session.Kelas) + ')',
        bukti: bukti
      }], 'LAMPIRAN BUKTI FOTO HARIAN');
    }

    var tInfo = teacherInfo || {
      roleLabel: 'Wali Kelas / Pembimbing,',
      name: session.WaliKelas || 'Wali Kelas'
    };
    await drawKepsekAndTeacherSignatures(doc, fy, settings, tInfo);

    addFooterPageNumbers(doc);
    var fname = 'Laporan_Harian_' + toPdfSafeText(session.Kelas).replace(/\s+/g, '_') + '_' + toPdfSafeText(String(session.Tanggal || '').slice(0, 10)) + '.pdf';
    outputPdf(doc, fname, true, previewWin);
  }

  /* ==================== 4. PDF REKAP KEJADIAN / BIMBINGAN ==================== */
  async function generateRekapKejadianPdf(rows, filterInfo, settings, teacherInfo) {
    var previewWin = openPendingPreviewTab('Rekap Kejadian & Bimbingan');
    var jsPDF = window.jspdf.jsPDF;
    var doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
    var y = await drawKopSurat(doc, settings);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('REKAPITULASI KEJADIAN & BIMBINGAN MURID', 148.5, y + 1, { align: 'center' });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.text(toPdfSafeText(filterInfo || 'Semua Data'), 148.5, y + 6, { align: 'center' });

    doc.autoTable({
      startY: y + 10,
      margin: { left: 14, right: 14 },
      theme: 'grid',
      headStyles: { fillColor: [15, 118, 110], textColor: 255, fontSize: 8 },
      styles: { fontSize: 7.8, cellPadding: 2 },
      head: [['No', 'Tanggal', 'Kelas', 'Nama Murid', 'Lokasi / Kategori', 'Uraian Jenis Masalah', 'Penanganan', 'Tindak Lanjut', 'Bukti', 'Pelapor']],
      body: rows.map(function (r, idx) {
        var bArr = parseBuktiArray(r.BuktiJson);
        return [
          idx + 1,
          toPdfSafeText(r.Tanggal),
          toPdfSafeText(r.Kelas),
          toPdfSafeText(r.NamaMurid),
          toPdfSafeText(r.KonteksLokasi) + ' / ' + toPdfSafeText(r.KategoriMasalah),
          toPdfSafeText(r.UraianMasalah),
          toPdfSafeText(r.Penanganan),
          toPdfSafeText(r.TindakLanjut),
          bArr.length ? (bArr.length + ' foto') : '-',
          toPdfSafeText(r.Pelapor)
        ];
      })
    });

    var groups = rows.map(function (r) {
      return {
        tanggal: String(r.Tanggal || '').slice(0, 10),
        heading: toPdfSafeText(String(r.Tanggal || '').slice(0, 10)) + ' | ' + toPdfSafeText(r.NamaMurid) + ' (' + toPdfSafeText(r.Kelas) + ') - ' + toPdfSafeText(r.KategoriMasalah),
        bukti: parseBuktiArray(r.BuktiJson)
      };
    });
    var fy = await drawEvidenceImagesGrid(doc, doc.lastAutoTable.finalY + 4, groups, 'LAMPIRAN BUKTI FOTO KEJADIAN & BIMBINGAN');
    await drawKepsekAndTeacherSignatures(doc, fy, settings, teacherInfo || { roleLabel: 'Guru / Wali Kelas / BK,' });

    addFooterPageNumbers(doc);
    outputPdf(doc, 'Rekap_Kejadian_Bimbingan.pdf', true, previewWin);
  }

  /* ==================== 5. PDF REKAP JURNAL MENGAJAR ==================== */
  async function generateRekapJurnalPdf(rows, filterInfo, settings, teacherInfo, effInfo) {
    var previewWin = openPendingPreviewTab('Rekap Jurnal Mengajar');
    var jsPDF = window.jspdf.jsPDF;
    var doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
    var y = await drawKopSurat(doc, settings);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('REKAPITULASI JURNAL MENGAJAR GURU', 148.5, y + 1, { align: 'center' });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    var subText = toPdfSafeText(filterInfo || 'Semua Data');
    if (effInfo) subText += '  |  ' + toPdfSafeText(effInfo);
    doc.text(subText, 148.5, y + 6, { align: 'center' });

    var sigMap = (teacherInfo && teacherInfo.signaturesMap) || {};
    var rowMeta = await Promise.all(rows.map(async function (r) {
      var bArr = parseBuktiArray(r.BuktiJson);
      var linkUrl = bArr.length ? resolveBuktiUrl(bArr[0]) : '';
      var guruKey = String(r.NamaGuru || '').trim().toLowerCase();
      var ttdRef = r.TtdDataUrl || sigMap[guruKey] || (teacherInfo && teacherInfo.name && guruKey === String(teacherInfo.name).trim().toLowerCase() ? (teacherInfo.ttdDataUrl || '') : '');
      var ttdImg = null;
      if (ttdRef) {
        ttdImg = String(ttdRef).indexOf('data:image/') === 0 ? ttdRef : await fetchAssetBase64(ttdRef);
      }
      return { bArr: bArr, linkUrl: linkUrl, ttdImg: (ttdImg && String(ttdImg).indexOf('data:image/') === 0) ? ttdImg : null };
    }));

    doc.autoTable({
      startY: y + 10,
      margin: { left: 14, right: 14 },
      theme: 'grid',
      headStyles: { fillColor: [15, 118, 110], textColor: 255, fontSize: 7.4 },
      styles: { fontSize: 7.2, cellPadding: 1.5, minCellHeight: 11, valign: 'middle' },
      columnStyles: {
        0: { cellWidth: 8, halign: 'center' },
        1: { cellWidth: 19 },
        2: { cellWidth: 28 },
        3: { cellWidth: 16 },
        4: { cellWidth: 12 },
        5: { cellWidth: 10, halign: 'center' },
        6: { cellWidth: 24 },
        7: { cellWidth: 34 },
        8: { cellWidth: 34 },
        9: { cellWidth: 20 },
        10: { cellWidth: 26 },
        11: { cellWidth: 17, halign: 'center' },
        12: { cellWidth: 21, halign: 'center' }
      },
      head: [['No', 'Tanggal', 'Mata Pelajaran', 'Kelas', 'Jam', 'Pert.', 'Model Pembelajaran', 'Materi Pembelajaran', 'Murid Tdk Hadir', 'Ketuntasan', 'Nama Guru', 'Bukti', 'TTD']],
      body: rows.map(function (r, idx) {
        var meta = rowMeta[idx] || {};
        var bArr = meta.bArr || [];
        var buktiLabel = '-';
        if (bArr.length) {
          buktiLabel = meta.linkUrl ? (bArr.length > 1 ? ('Buka (' + bArr.length + ')') : 'Buka Link') : (bArr.length + ' file');
        }
        return [
          idx + 1,
          toPdfSafeText(String(r.Tanggal || '').slice(0, 10)),
          toPdfSafeText(r.MataPelajaran),
          toPdfSafeText(r.Kelas),
          toPdfSafeText(r.JamKe),
          toPdfSafeText(r.PertemuanKe),
          toPdfSafeText(r.ModelPembelajaran),
          toPdfSafeText(r.MateriPembelajaran),
          toPdfSafeText(r.MuridTidakHadir || 'Hadir Semua'),
          toPdfSafeText(r.KetuntasanMateri),
          toPdfSafeText(r.NamaGuru),
          buktiLabel,
          meta.ttdImg ? '' : '-'
        ];
      }),
      didParseCell: function (data) {
        if (data.section === 'body' && data.column.index === 11) {
          var meta = rowMeta[data.row.index];
          if (meta && meta.linkUrl) {
            data.cell.styles.textColor = [3, 105, 161];
            data.cell.styles.fontStyle = 'bold';
          }
        }
      },
      didDrawCell: function (data) {
        if (data.section !== 'body') return;
        var meta = rowMeta[data.row.index];
        if (!meta) return;
        if (data.column.index === 11 && meta.linkUrl && typeof doc.link === 'function') {
          doc.link(data.cell.x, data.cell.y, data.cell.width, data.cell.height, { url: meta.linkUrl });
        }
        if (data.column.index === 12 && meta.ttdImg) {
          drawProportionalImage(doc, meta.ttdImg, data.cell.x + 1.5, data.cell.y + 1.2, data.cell.width - 3, data.cell.height - 2.4, true);
        }
      }
    });

    var groups = rows.map(function (r) {
      return {
        tanggal: String(r.Tanggal || '').slice(0, 10),
        heading: toPdfSafeText(String(r.Tanggal || '').slice(0, 10)) + ' | ' + toPdfSafeText(r.MataPelajaran) + ' (' + toPdfSafeText(r.Kelas) + ') - ' + toPdfSafeText(r.NamaGuru),
        bukti: parseBuktiArray(r.BuktiJson)
      };
    });
    var fy = await drawEvidenceImagesGrid(doc, doc.lastAutoTable.finalY + 4, groups, 'LAMPIRAN BUKTI KEGIATAN MENGAJAR');
    await drawKepsekAndTeacherSignatures(doc, fy, settings, teacherInfo || { roleLabel: 'Guru Mata Pelajaran,' });

    addFooterPageNumbers(doc);
    outputPdf(doc, 'Rekap_Jurnal_Mengajar.pdf', true, previewWin);
  }

  /* ==================== 6. PDF REKAP KEGIATAN GURU WALI ==================== */
  async function generateRekapGuruWaliPdf(rows, filterInfo, settings, teacherInfo) {
    var previewWin = openPendingPreviewTab('Rekap Kegiatan Guru Wali');
    var jsPDF = window.jspdf.jsPDF;
    var doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
    var y = await drawKopSurat(doc, settings);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('REKAPITULASI KEGIATAN PENDAMPINGAN GURU WALI', 148.5, y + 1, { align: 'center' });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.text(toPdfSafeText(filterInfo || 'Semua Data'), 148.5, y + 6, { align: 'center' });

    var sigMap = (teacherInfo && teacherInfo.signaturesMap) || {};
    var rowMeta = await Promise.all(rows.map(async function (r) {
      var bArr = parseBuktiArray(r.BuktiJson);
      var linkUrl = bArr.length ? resolveBuktiUrl(bArr[0]) : '';
      var guruKey = String(r.NamaGuru || '').trim().toLowerCase();
      var ttdRef = r.TtdDataUrl || sigMap[guruKey] || (teacherInfo && teacherInfo.name && guruKey === String(teacherInfo.name).trim().toLowerCase() ? (teacherInfo.ttdDataUrl || '') : '');
      var ttdImg = null;
      if (ttdRef) {
        ttdImg = String(ttdRef).indexOf('data:image/') === 0 ? ttdRef : await fetchAssetBase64(ttdRef);
      }
      return { bArr: bArr, linkUrl: linkUrl, ttdImg: (ttdImg && String(ttdImg).indexOf('data:image/') === 0) ? ttdImg : null };
    }));

    doc.autoTable({
      startY: y + 10,
      margin: { left: 14, right: 14 },
      theme: 'grid',
      headStyles: { fillColor: [15, 118, 110], textColor: 255, fontSize: 7.5 },
      styles: { fontSize: 7.3, cellPadding: 1.6, minCellHeight: 11, valign: 'middle' },
      columnStyles: {
        0: { cellWidth: 8, halign: 'center' },
        1: { cellWidth: 26 },
        2: { cellWidth: 34 },
        3: { cellWidth: 40 },
        4: { cellWidth: 20 },
        5: { cellWidth: 44 },
        6: { cellWidth: 40 },
        7: { cellWidth: 28 },
        8: { cellWidth: 16, halign: 'center' },
        9: { cellWidth: 13, halign: 'center' }
      },
      head: [['No', 'Tanggal', 'Guru Wali & NIP', 'Murid Didampingi', 'Kategori', 'Topik / Masalah', 'Tindak Lanjut', 'Keterangan', 'Bukti', 'TTD']],
      body: rows.map(function (r, idx) {
        var meta = rowMeta[idx] || {};
        var bArr = meta.bArr || [];
        var buktiLabel = '-';
        if (bArr.length) {
          buktiLabel = meta.linkUrl ? (bArr.length > 1 ? ('Buka (' + bArr.length + ')') : 'Buka Link') : (bArr.length + ' file');
        }
        var tglFmt = (global.AppCore && global.AppCore.formatDateLongId) ? global.AppCore.formatDateLongId(r.Tanggal) : String(r.Tanggal || '').slice(0, 10);
        var guruTxt = toPdfSafeText(r.NamaGuru) + (r.NIP && r.NIP !== '-' ? ('\nNIP. ' + toPdfSafeText(r.NIP)) : '');
        return [
          idx + 1,
          toPdfSafeText(tglFmt),
          guruTxt,
          toPdfSafeText(r.NamaMuridList),
          toPdfSafeText(r.Kategori || 'Individu'),
          toPdfSafeText(r.TopikMasalah),
          toPdfSafeText(r.TindakLanjut || '-'),
          toPdfSafeText(r.Keterangan || '-'),
          buktiLabel,
          meta.ttdImg ? '' : '-'
        ];
      }),
      didParseCell: function (data) {
        if (data.section === 'body' && data.column.index === 8) {
          var meta = rowMeta[data.row.index];
          if (meta && meta.linkUrl) {
            data.cell.styles.textColor = [3, 105, 161];
            data.cell.styles.fontStyle = 'bold';
          }
        }
      },
      didDrawCell: function (data) {
        if (data.section !== 'body') return;
        var meta = rowMeta[data.row.index];
        if (!meta) return;
        if (data.column.index === 8 && meta.linkUrl && typeof doc.link === 'function') {
          doc.link(data.cell.x, data.cell.y, data.cell.width, data.cell.height, { url: meta.linkUrl });
        }
        if (data.column.index === 9 && meta.ttdImg) {
          drawProportionalImage(doc, meta.ttdImg, data.cell.x + 1.2, data.cell.y + 1.2, data.cell.width - 2.4, data.cell.height - 2.4, true);
        }
      }
    });

    var groups = rows.map(function (r) {
      return {
        tanggal: String(r.Tanggal || '').slice(0, 10),
        heading: toPdfSafeText(String(r.Tanggal || '').slice(0, 10)) + ' | ' + toPdfSafeText(r.NamaMuridList) + ' (' + toPdfSafeText(r.Kategori || 'Individu') + ') - ' + toPdfSafeText(r.NamaGuru),
        bukti: parseBuktiArray(r.BuktiJson)
      };
    });
    var fy = await drawEvidenceImagesGrid(doc, doc.lastAutoTable.finalY + 4, groups, 'LAMPIRAN BUKTI KEGIATAN GURU WALI');
    await drawKepsekAndTeacherSignatures(doc, fy, settings, teacherInfo || { roleLabel: 'Guru Wali,' });

    addFooterPageNumbers(doc);
    outputPdf(doc, 'Rekap_Kegiatan_Guru_Wali.pdf', true, previewWin);
  }

  global.PdfEngine = {
    generateStudentBiodataPdf: generateStudentBiodataPdf,
    generateRekapBiodataPdf: generateRekapBiodataPdf,
    generateRekapAbsensiPdf: generateRekapAbsensiPdf,
    generateDailyAttendancePdf: generateDailyAttendancePdf,
    generateRekapKejadianPdf: generateRekapKejadianPdf,
    generateRekapJurnalPdf: generateRekapJurnalPdf,
    generateRekapGuruWaliPdf: generateRekapGuruWaliPdf
  };
})(window);
