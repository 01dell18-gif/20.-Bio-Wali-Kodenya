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
        doc.addImage(kopData, detectImageFormat(kopData), 14, 10, pageW - 28, 28, undefined, 'FAST');
        doc.setDrawColor(15, 118, 110);
        doc.setLineWidth(0.6);
        doc.line(14, 40, pageW - 14, 40);
        return 45;
      } catch (e) {}
    }

    var logoData = await fetchAssetBase64(logoId);
    if (logoData) {
      try {
        doc.addImage(logoData, detectImageFormat(logoData), 14, 12, 20, 20, undefined, 'FAST');
      } catch (e) {}
    }

    var namaSekolah = toPdfSafeText((settings && (settings.namaSekolah || settings.NAMA_SEKOLAH)) || 'SMK Negeri Teknologi & Vokasi');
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

  function outputPdf(doc, fname, isPreview) {
    if (isPreview) {
      try {
        var blobUrl = doc.output('bloburl');
        var win = window.open(blobUrl, '_blank');
        if (!win) {
          doc.save(fname);
          global.AppCore.showToast('Popup preview diblokir browser; file langsung diunduh.', 'warn');
        }
        return fname;
      } catch (e) {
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
        ['Tempat, Tgl Lahir', ': ' + toPdfSafeText(bio.TempatLahir) + ', ' + toPdfSafeText(bio.TanggalLahir)],
        ['Jenis Kelamin', ': ' + toPdfSafeText(bio.JenisKelamin)],
        ['No. WhatsApp Aktif', ': ' + toPdfSafeText(bio.NoWA)]
      ]
    });

    y = Math.max(doc.lastAutoTable.finalY + 4, y + 39);

    function sectionTable(title, rows) {
      doc.autoTable({
        startY: y,
        margin: { left: 14, right: 14 },
        theme: 'grid',
        headStyles: { fillColor: [15, 118, 110], textColor: 255, fontSize: 9, fontStyle: 'bold' },
        styles: { fontSize: 8.3, cellPadding: 2, lineColor: [226, 232, 240], textColor: [15, 23, 42] },
        columnStyles: { 0: { fontStyle: 'bold', cellWidth: 58, fillColor: [248, 250, 252] } },
        head: [[{ content: title, colSpan: 2 }]],
        body: rows.map(function (r) { return [toPdfSafeText(r[0]), toPdfSafeText(r[1])]; })
      });
      y = doc.lastAutoTable.finalY + 4;
    }

    sectionTable('1. Data Pribadi Lanjutan', [
      ['Agama', bio.Agama],
      ['Kewarganegaraan', bio.Kewarganegaraan],
      ['Alamat Lengkap', bio.AlamatLengkap],
      ['Kode Pos', bio.KodePos]
    ]);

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
    return outputPdf(doc, fname, !!(opts && opts.preview));
  }

  /* ==================== 2. PDF REKAP BIODATA ==================== */
  async function generateRekapBiodataPdf(rows, filterInfo, settings) {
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
      head: [['No', 'Kelas', 'NISN / NIS', 'Nama Lengkap', 'L/P', 'No. WA', 'Sekolah Asal', 'Ortu / No HP', 'Bansos', 'Status']],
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
          toPdfSafeText(r.Status)
        ];
      })
    });

    addFooterPageNumbers(doc);
    outputPdf(doc, 'Rekap_Biodata_Murid.pdf', true);
  }

  /* ==================== 3. PDF REKAP ABSENSI ==================== */
  async function generateRekapAbsensiPdf(summaryRows, filterInfo, settings) {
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

    var fy = doc.lastAutoTable.finalY + 10;
    if (fy > 250) { doc.addPage(); fy = 20; }
    doc.setFontSize(9);
    doc.text('Mengetahui Kepala Sekolah,', 135, fy);
    doc.setFont('helvetica', 'bold');
    doc.text(toPdfSafeText((settings && settings.KEPALA_SEKOLAH) || 'Kepala Sekolah'), 135, fy + 18);

    addFooterPageNumbers(doc);
    outputPdf(doc, 'Rekap_Absensi_Murid.pdf', true);
  }

  /* ==================== 4. PDF REKAP KEJADIAN / BIMBINGAN ==================== */
  async function generateRekapKejadianPdf(rows, filterInfo, settings) {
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
      head: [['No', 'Tanggal', 'Kelas', 'Nama Murid', 'Lokasi / Kategori', 'Uraian Jenis Masalah', 'Penanganan', 'Tindak Lanjut', 'Pelapor']],
      body: rows.map(function (r, idx) {
        return [
          idx + 1,
          toPdfSafeText(r.Tanggal),
          toPdfSafeText(r.Kelas),
          toPdfSafeText(r.NamaMurid),
          toPdfSafeText(r.KonteksLokasi) + ' / ' + toPdfSafeText(r.KategoriMasalah),
          toPdfSafeText(r.UraianMasalah),
          toPdfSafeText(r.Penanganan),
          toPdfSafeText(r.TindakLanjut),
          toPdfSafeText(r.Pelapor)
        ];
      })
    });

    addFooterPageNumbers(doc);
    outputPdf(doc, 'Rekap_Kejadian_Bimbingan.pdf', true);
  }

  global.PdfEngine = {
    generateStudentBiodataPdf: generateStudentBiodataPdf,
    generateRekapBiodataPdf: generateRekapBiodataPdf,
    generateRekapAbsensiPdf: generateRekapAbsensiPdf,
    generateRekapKejadianPdf: generateRekapKejadianPdf
  };
})(window);
