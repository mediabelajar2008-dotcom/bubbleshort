/**
 * LEARNING ANALYTICS - MEDIA PEMBELAJARAN BUBBLE SORT
 * Tempel seluruh kode ini ke Extensions > Apps Script pada Google Sheets.
 * 1) SPREADSHEET_ID sudah diisi sesuai spreadsheet proyek.
 * 2) Jalankan testSpreadsheetConnection(), lalu setupLearningAnalytics().
 * 3) Deploy sebagai Web App (Execute as: Me; Who has access: Anyone jika kebijakan akun mengizinkan).
 */
const SPREADSHEET_ID = '1pP2rkK3SPd8Xxyd6OJuAqEJKsLr1IIRh7ZseX-1NznY';

const SHEETS = {
  log: {
    name: 'Log Aktivitas',
    headers: ['Timestamp', 'Student_ID', 'Session_ID', 'Event', 'Screen', 'Module', 'Duration_Seconds', 'Detail_JSON', 'Event_ID']
  },
  answers: {
    name: 'Jawaban Kuis',
    headers: ['Timestamp', 'Student_ID', 'Session_ID', 'Attempt', 'Question_ID', 'Topic', 'Selected_Index', 'Selected_Answer', 'Correct', 'Duration_Seconds', 'Detail_JSON']
  },
  results: {
    name: 'Hasil Kuis',
    headers: ['Timestamp', 'Student_ID', 'Session_ID', 'Attempt', 'Correct_Count', 'Total_Questions', 'Score', 'Passed', 'Duration_Seconds', 'Wrong_Topics']
  }
};

function getSpreadsheet_() {
  if (!SPREADSHEET_ID || SPREADSHEET_ID === 'GANTI_DENGAN_ID_GOOGLE_SHEETS') {
    throw new Error('SPREADSHEET_ID belum diisi. Periksa konstanta SPREADSHEET_ID di bagian paling atas.');
  }
  try {
    return SpreadsheetApp.openById(SPREADSHEET_ID);
  } catch (error) {
    throw new Error(
      'Tidak dapat membuka Google Sheets. Pastikan ID benar dan akun yang menjalankan Apps Script memiliki akses Editor ke spreadsheet. Detail: ' +
      String(error && error.message ? error.message : error)
    );
  }
}

/** Jalankan fungsi ini terlebih dahulu untuk mengecek akses spreadsheet. */
function testSpreadsheetConnection() {
  const ss = getSpreadsheet_();
  const message = 'Koneksi berhasil. Spreadsheet: ' + ss.getName() + ' | ID: ' + ss.getId();
  Logger.log(message);
  return message;
}

function ensureSheet_(ss, definition) {
  let sheet = ss.getSheetByName(definition.name);
  if (!sheet) sheet = ss.insertSheet(definition.name);
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, definition.headers.length).setValues([definition.headers]);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, definition.headers.length)
      .setBackground('#12304A')
      .setFontColor('#FFFFFF')
      .setFontWeight('bold');
  }
  return sheet;
}

function setupLearningAnalytics() {
  const ss = getSpreadsheet_();
  Object.keys(SHEETS).forEach(key => ensureSheet_(ss, SHEETS[key]));
  ensureSheet_(ss, { name: 'Dashboard', headers: ['Dashboard Learning Analytics'] });
  ensureSheet_(ss, { name: 'Analisis Soal', headers: ['Question_ID', 'Topic', 'Total Jawaban', 'Benar', 'Salah', 'Akurasi (%)'] });
  ensureSheet_(ss, { name: 'Rekap Peserta', headers: ['Student_ID', 'Jumlah Percobaan', 'Rata-rata Nilai', 'Nilai Terbaik', 'Nilai Terakhir', 'Status Percobaan Terakhir'] });
  buildLearningDashboard();
  const message = 'Struktur Learning Analytics berhasil disiapkan pada: ' + ss.getName();
  Logger.log(message);
  return message;
}

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Learning Analytics')
    .addItem('Buat / Perbarui Dashboard', 'buildLearningDashboard')
    .addItem('Siapkan Struktur Sheet', 'setupLearningAnalytics')
    .addToUi();
}

function doGet() {
  return jsonOutput_({
    service: 'Learning Analytics Bubble Sort',
    status: 'ready',
    message: 'Endpoint aktif. Prototype mengirim event menggunakan HTTP POST.'
  });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    if (!e || !e.postData || !e.postData.contents) throw new Error('Payload kosong.');
    const payload = JSON.parse(e.postData.contents);
    const studentId = String(payload.studentId || '').trim().toUpperCase();
    const sessionId = String(payload.sessionId || '').trim();
    const eventName = String(payload.event || '').trim();
    if (!/^[A-Z0-9_-]{3,20}$/.test(studentId)) throw new Error('Student_ID tidak valid.');
    if (!sessionId || !eventName) throw new Error('Session_ID dan event wajib diisi.');

    lock.waitLock(10000);
    const ss = getSpreadsheet_();
    const logSheet = ensureSheet_(ss, SHEETS.log);
    const timestamp = payload.timestamp || new Date().toISOString();
    const duration = Number(payload.durationSeconds || 0);
    const moduleName = payload.module || '';
    const screen = payload.screen || '';

    logSheet.appendRow([
      timestamp,
      studentId,
      sessionId,
      eventName,
      screen,
      moduleName,
      duration,
      JSON.stringify(payload),
      payload.eventId || ''
    ]);

    if (eventName === 'quiz_answer') {
      const answerSheet = ensureSheet_(ss, SHEETS.answers);
      answerSheet.appendRow([
        timestamp,
        studentId,
        sessionId,
        Number(payload.attempt || 1),
        payload.questionId || '',
        payload.topic || '',
        Number(payload.selectedIndex ?? -1),
        payload.selectedAnswer || '',
        Boolean(payload.isCorrect),
        Number(payload.durationSeconds || 0),
        JSON.stringify(payload)
      ]);
    }

    if (eventName === 'quiz_completed') {
      const resultSheet = ensureSheet_(ss, SHEETS.results);
      resultSheet.appendRow([
        timestamp,
        studentId,
        sessionId,
        Number(payload.attempt || 1),
        Number(payload.correctCount || 0),
        Number(payload.totalQuestions || 0),
        Number(payload.score || 0),
        Boolean(payload.passed),
        Number(payload.durationSeconds || 0),
        payload.wrongTopics || ''
      ]);
    }

    return jsonOutput_({ ok: true, eventId: payload.eventId || '' });
  } catch (error) {
    return jsonOutput_({ ok: false, error: String(error.message || error) });
  } finally {
    try { lock.releaseLock(); } catch (ignored) {}
  }
}

function buildLearningDashboard() {
  const ss = getSpreadsheet_();
  const logSheet = ensureSheet_(ss, SHEETS.log);
  const answerSheet = ensureSheet_(ss, SHEETS.answers);
  const resultSheet = ensureSheet_(ss, SHEETS.results);
  const dashboard = ensureSheet_(ss, { name: 'Dashboard', headers: ['Dashboard Learning Analytics'] });
  const analysis = ensureSheet_(ss, { name: 'Analisis Soal', headers: ['Question_ID', 'Topic', 'Total Jawaban', 'Benar', 'Salah', 'Akurasi (%)'] });
  const recap = ensureSheet_(ss, { name: 'Rekap Peserta', headers: ['Student_ID', 'Jumlah Percobaan', 'Rata-rata Nilai', 'Nilai Terbaik', 'Nilai Terakhir', 'Status Percobaan Terakhir'] });

  const logRows = readData_(logSheet);
  const answerRows = readData_(answerSheet);
  const resultRows = readData_(resultSheet);
  const participants = new Set(logRows.map(row => String(row[1] || '')).filter(Boolean));
  const sessions = new Set(logRows.map(row => String(row[2] || '')).filter(Boolean));
  const simulationCompleted = logRows.filter(row => row[3] === 'simulation_completed').length;
  const invalidPairs = logRows.filter(row => row[3] === 'simulation_invalid_pair').length;
  const quizScores = resultRows.map(row => Number(row[6] || 0)).filter(Number.isFinite);
  const averageScore = quizScores.length ? quizScores.reduce((a, b) => a + b, 0) / quizScores.length : 0;
  const passCount = resultRows.filter(row => row[7] === true || String(row[7]).toLowerCase() === 'true').length;
  const passRate = resultRows.length ? (passCount / resultRows.length) * 100 : 0;
  const durationRows = logRows.filter(row => row[3] === 'screen_duration');
  const totalLearningMinutes = durationRows.reduce((sum, row) => sum + Number(row[6] || 0), 0) / 60;

  // Aggregate question-level performance for diagnostic analytics.
  const questionMap = {};
  answerRows.forEach(row => {
    const questionId = String(row[4] || '');
    if (!questionId) return;
    if (!questionMap[questionId]) {
      questionMap[questionId] = { topic: String(row[5] || ''), total: 0, correct: 0, wrong: 0 };
    }
    questionMap[questionId].total += 1;
    const isCorrect = row[8] === true || String(row[8]).toLowerCase() === 'true';
    if (isCorrect) questionMap[questionId].correct += 1;
    else questionMap[questionId].wrong += 1;
  });
  const questionStats = Object.keys(questionMap).sort().map(id => {
    const item = questionMap[id];
    return [id, item.topic, item.total, item.correct, item.wrong, item.total ? item.correct / item.total * 100 : 0];
  });

  // Aggregate quiz attempts by anonymous student code.
  const studentMap = {};
  resultRows.forEach(row => {
    const id = String(row[1] || '');
    if (!id) return;
    if (!studentMap[id]) studentMap[id] = [];
    studentMap[id].push({ score: Number(row[6] || 0), passed: row[7] === true || String(row[7]).toLowerCase() === 'true', timestamp: String(row[0] || '') });
  });
  const studentRows = Object.keys(studentMap).sort().map(id => {
    const attempts = studentMap[id];
    const scores = attempts.map(item => item.score);
    const last = attempts[attempts.length - 1];
    return [id, attempts.length, average_(scores), Math.max.apply(null, scores), last.score, last.passed ? 'Lulus' : 'Perlu Penguatan'];
  });

  // Rebuild dashboard and supporting tables.
  dashboard.clear();
  dashboard.getCharts().forEach(chart => dashboard.removeChart(chart));
  dashboard.getRange('A1:H1').merge().setValue('LEARNING ANALYTICS — MEDIA PEMBELAJARAN BUBBLE SORT');
  dashboard.getRange('A1:H1').setBackground('#12304A').setFontColor('#FFFFFF').setFontWeight('bold').setFontSize(14);
  dashboard.getRange('A3:B3').setValues([['Total Peserta', participants.size]]);
  dashboard.getRange('C3:D3').setValues([['Sesi Tercatat', sessions.size]]);
  dashboard.getRange('E3:F3').setValues([['Percobaan Kuis', resultRows.length]]);
  dashboard.getRange('G3:H3').setValues([['Rata-rata Nilai', round_(averageScore, 1)]]);
  dashboard.getRange('A4:B4').setValues([['Kelulusan Percobaan', `${round_(passRate, 1)}%`]]);
  dashboard.getRange('C4:D4').setValues([['Simulasi Selesai', simulationCompleted]]);
  dashboard.getRange('E4:F4').setValues([['Pasangan Tidak Valid', invalidPairs]]);
  dashboard.getRange('G4:H4').setValues([['Durasi Belajar (menit)', round_(totalLearningMinutes, 1)]]);
  dashboard.getRange('A3:H4').setBackground('#E8F3F8').setFontWeight('bold').setHorizontalAlignment('center');
  dashboard.getRange('A6:H6').merge().setValue('DESCRIPTIVE ANALYTICS');
  dashboard.getRange('A6:H6').setBackground('#D8EAF3').setFontWeight('bold');
  dashboard.getRange('A7:H7').merge().setValue(`Terdapat ${participants.size} peserta dengan ${resultRows.length} percobaan kuis. Rata-rata nilai seluruh percobaan ${round_(averageScore, 1)} dan tingkat kelulusan percobaan ${round_(passRate, 1)}%.`);
  dashboard.getRange('A9:H9').merge().setValue('DIAGNOSTIC ANALYTICS');
  dashboard.getRange('A9:H9').setBackground('#D8EAF3').setFontWeight('bold');

  const lowest = questionStats.length ? questionStats.reduce((a, b) => (b[5] < a[5] ? b : a)) : null;
  const diagnosticText = lowest
    ? `${lowest[0]} (${lowest[1]}) memiliki akurasi terendah ${round_(lowest[5], 1)}% dari ${lowest[2]} jawaban. Ini merupakan indikasi bagian yang perlu ditinjau; data belum membuktikan penyebab kesulitan. Periksa materi, redaksi soal, dan pola jawaban sebelum mengambil keputusan.`
    : 'Belum ada jawaban kuis yang terkumpul. Analisis soal akan muncul setelah peserta menyelesaikan kuis.';
  dashboard.getRange('A10:H11').merge().setValue(diagnosticText).setWrap(true).setVerticalAlignment('middle');
  dashboard.getRange('A13:H13').merge().setValue('RECOMMENDATION');
  dashboard.getRange('A13:H13').setBackground('#D8EAF3').setFontWeight('bold');
  const recommendationText = lowest
    ? `Tinjau kembali topik “${lowest[1]}”, periksa kesesuaian materi dan redaksi ${lowest[0]}, lalu berikan latihan tambahan dan kuis ulang. Rekomendasi ini perlu dikaji pengajar sesuai konteks kelas.`
    : 'Kumpulkan data jawaban kuis terlebih dahulu sebelum memberikan rekomendasi berbasis hasil.';
  dashboard.getRange('A14:H15').merge().setValue(recommendationText).setWrap(true).setVerticalAlignment('middle');
  dashboard.setColumnWidths(1, 8, 145);
  dashboard.setRowHeights(10, 2, 34);
  dashboard.setRowHeights(14, 2, 30);

  analysis.clear();
  analysis.getRange(1, 1, 1, 6).setValues([SHEETS.answers.headers.slice(4, 6).concat(['Total Jawaban', 'Benar', 'Salah', 'Akurasi (%)'])]);
  if (questionStats.length) analysis.getRange(2, 1, questionStats.length, 6).setValues(questionStats);
  styleTable_(analysis, 6);
  analysis.getRange(2, 6, Math.max(1, questionStats.length), 1).setNumberFormat('0.0"%"');

  recap.clear();
  recap.getRange(1, 1, 1, 6).setValues([['Student_ID', 'Jumlah Percobaan', 'Rata-rata Nilai', 'Nilai Terbaik', 'Nilai Terakhir', 'Status Percobaan Terakhir']]);
  if (studentRows.length) recap.getRange(2, 1, studentRows.length, 6).setValues(studentRows);
  styleTable_(recap, 6);

  if (questionStats.length) {
    const chart = dashboard.newChart()
      .setChartType(Charts.ChartType.BAR)
      .addRange(analysis.getRange(1, 1, questionStats.length + 1, 1))
      .addRange(analysis.getRange(1, 6, questionStats.length + 1, 1))
      .setOption('title', 'Akurasi Jawaban per Soal')
      .setOption('legend', { position: 'none' })
      .setOption('hAxis', { minValue: 0, maxValue: 100, title: 'Akurasi (%)' })
      .setPosition(17, 1, 0, 0)
      .build();
    dashboard.insertChart(chart);
  }
  if (studentRows.length) {
    const chart = dashboard.newChart()
      .setChartType(Charts.ChartType.COLUMN)
      .addRange(recap.getRange(1, 1, studentRows.length + 1, 1))
      .addRange(recap.getRange(1, 5, studentRows.length + 1, 1))
      .setOption('title', 'Nilai Terakhir per Peserta')
      .setOption('legend', { position: 'none' })
      .setOption('vAxis', { minValue: 0, maxValue: 100 })
      .setPosition(17, 8, 0, 0)
      .build();
    dashboard.insertChart(chart);
  }
  SpreadsheetApp.flush();
}

function readData_(sheet) {
  if (sheet.getLastRow() < 2) return [];
  return sheet.getRange(2, 1, sheet.getLastRow() - 1, sheet.getLastColumn()).getValues();
}

function styleTable_(sheet, columnCount) {
  sheet.setFrozenRows(1);
  sheet.getRange(1, 1, 1, columnCount)
    .setBackground('#12304A')
    .setFontColor('#FFFFFF')
    .setFontWeight('bold');
  sheet.autoResizeColumns(1, columnCount);
}

function average_(values) {
  return values.length ? values.reduce((sum, value) => sum + Number(value || 0), 0) / values.length : 0;
}

function round_(value, decimals) {
  const factor = Math.pow(10, decimals || 0);
  return Math.round(Number(value || 0) * factor) / factor;
}

function jsonOutput_(value) {
  return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON);
}
