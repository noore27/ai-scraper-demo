function refreshAllCalendars() {
  refreshAnyCalendar({
    sheetName: 'Weekly',
    type: 'weekly'
  });
  refreshAnyCalendar({
    sheetName: 'Monthly Overview',
    type: 'monthly'
  });
}

// *** Asıl Takvim Fonksiyonu ***
function refreshAnyCalendar(options) {
  var ss = SpreadsheetApp.getActive();
  var dataSheet = ss.getSheetByName('Data');
  var targetSheet = ss.getSheetByName(options.sheetName);

  var categories = [
    'FOCUS', 'WEBSITE', 'ORGANIC', 'EMAIL', 'PRESS',
    'GIFTING', 'LIBERTY', 'MECCA', 'BOURKE', 'OTHER'
  ];

  var categoryColors = {
    "FOCUS": "#3F51B5",
    "WEBSITE": "#03A9F4",
    "ORGANIC": "#00BCD4",
    "EMAIL": "#009688",
    "PRESS": "#03A9F4",
    "GIFTING": "#FFB300",
    "LIBERTY": "#CBAF87",
    "MECCA": "#CBAF87",
    "BOURKE": "#CBAF87",
    "OTHER": "#E0E0E0"
  };

  // --- A1 dışında tüm tabloyu temizle ---
  if (targetSheet.getLastRow() > 1 || targetSheet.getLastColumn() > 1) {
    if (targetSheet.getLastColumn() > 1) {
      targetSheet.getRange(1, 2, 1, targetSheet.getLastColumn() - 1).clear();
    }
    if (targetSheet.getLastRow() > 1) {
      targetSheet.getRange(2, 1, targetSheet.getLastRow() - 1, targetSheet.getLastColumn()).clear();
    }
  }

  var timeLabels = [];
  var colCount = 0;
  var timeStarts = [], timeEnds = [];

  if (options.type === 'weekly') {
    // 52 HAFTA başlıklarını oluştur
    var first = new Date(2025, 0, 1);
    var day = first.getDay();
    var firstMon = new Date(2025, 0, 1 + ((8 - day) % 7));
    for (var i = 0; i < 52; i++) {
      var d1 = new Date(firstMon);
      d1.setDate(d1.getDate() + i * 7);
      var d2 = new Date(d1);
      d2.setDate(d2.getDate() + 7);
      timeLabels.push(
        Utilities.formatDate(d1, ss.getSpreadsheetTimeZone(), "d MMM") + " - " +
        Utilities.formatDate(d2, ss.getSpreadsheetTimeZone(), "d MMM")
      );
      timeStarts.push(d1);
      timeEnds.push(new Date(d2.getTime() - 1));
    }
    colCount = 52;
  } else if (options.type === 'monthly') {
    // 12 AY başlıklarını oluştur
    var months = [
      "JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE",
      "JULY", "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER"
    ];
    var year = 2025;
    for (var m = 0; m < 12; m++) {
      timeLabels.push(months[m]);
      var start = new Date(year, m, 1);
      var end = new Date(year, m + 1, 0, 23, 59, 59, 999);
      timeStarts.push(start);
      timeEnds.push(end);
    }
    colCount = 12;
  } else {
    throw new Error('Unknown calendar type!');
  }

  // Başlıkları B1, C1... yaz (A1 dokunma)
  targetSheet.getRange(1, 2, 1, colCount).setValues([timeLabels]);

  // Data'dan kayıtları çek
  var lastRow = dataSheet.getLastRow();
  if (lastRow < 2) return;
  var rows = dataSheet.getRange(2, 1, lastRow - 1, 5).getValues();
  var bgColors = dataSheet.getRange(2, 5, lastRow - 1, 1).getBackgrounds();

  // Blokları kategorilere ayır
  var categoryBlocks = {};
  categories.forEach(cat => categoryBlocks[cat] = []);
  var lastColorByCategory = {};

  rows.forEach(function(r, idx) {
    var start = r[0], end = r[1], cat = r[2], name = r[3], color = r[4];
    if (!start || !end || !cat || !name) return;

    var bgColor = bgColors[idx][0];
    if (!color || color === "" || color === "#ffffff" || color === "#FFFFFF") color = bgColor;
    if ((!color || color === "" || color === "#ffffff" || color === "#FFFFFF") && lastColorByCategory[cat]) color = lastColorByCategory[cat];
    if (!color || color === "" || color === "#ffffff" || color === "#FFFFFF") color = categoryColors[cat] || "#DCDCDC";
    lastColorByCategory[cat] = color;

    if (!(start instanceof Date)) start = new Date(start);
    if (!(end instanceof Date)) end = new Date(end);

    // Başlangıç ve bitiş zaman aralığını bul
    var startIdx = -1, endIdx = -1;
    for (var t = 0; t < colCount; t++) {
      if (start >= timeStarts[t] && start <= timeEnds[t]) startIdx = t;
      if (end >= timeStarts[t] && end <= timeEnds[t]) endIdx = t;
    }
    if (startIdx == -1) startIdx = 0;
    if (endIdx == -1) endIdx = colCount - 1;

    categoryBlocks[cat].push({
      startCol: startIdx + 2,
      endCol: endIdx + 2,
      name: name,
      color: color
    });
  });

  // Tabloyu oluştur
  var table = [];
  var mergeHeaders = [];

  categories.forEach(function(cat) {
    var blocks = categoryBlocks[cat];
    var slotTable = [];
    blocks.forEach(function(block) {
      var placed = false;
      for (var r = 0; r < slotTable.length; r++) {
        var row = slotTable[r];
        var conflict = false;
        for (var c = block.startCol - 2; c <= block.endCol - 2; c++) {
          if (row[c]) { conflict = true; break; }
        }
        if (!conflict) {
          for (var c = block.startCol - 2; c <= block.endCol - 2; c++) row[c] = true;
          row.push(block);
          placed = true;
          break;
        }
      }
      if (!placed) {
        var newRow = Array(colCount).fill(false);
        for (var c = block.startCol - 2; c <= block.endCol - 2; c++) newRow[c] = true;
        newRow.push(block);
        slotTable.push(newRow);
      }
    });

    var slotCount = (blocks.length === 0) ? 1 : slotTable.length;
    var firstRowIdx = table.length + 2;
    mergeHeaders.push([firstRowIdx, slotCount]);

    for (var r = 0; r < slotCount; r++) {
      var arr = [];
      arr.push(r === 0 ? cat : "");
      for (var w = 0; w < colCount; w++) arr.push("");
      table.push(arr);
    }

    for (var r = 0; r < slotTable.length; r++) {
      var row = slotTable[r];
      var block = row[colCount];
      if (!block) continue;
      table[table.length - slotTable.length + r][block.startCol - 1] = block.name;
      table[table.length - slotTable.length + r][block.startCol - 1 + 0.5] = {
        start: block.startCol,
        end: block.endCol,
        color: block.color
      };
      for (var col = block.startCol; col <= block.endCol; col++) {
        if (col !== block.startCol) {
          table[table.length - slotTable.length + r][col - 1] = null;
        }
      }
    }
  });

  // Tabloyu hedef sayfaya yaz (A2'den itibaren)
  targetSheet.getRange(2, 1, table.length, colCount + 1).setValues(
    table.map(row => row.map(cell => (typeof cell === "string" ? cell : (cell === null ? "" : ""))))
  );

  // Merge ve boyama işlemleri
  for (var r = 0; r < table.length; r++) {
    for (var c = 1; c < colCount + 1; c++) {
      var mergeInfo = table[r][c - 1 + 0.5];
      if (mergeInfo) {
        var mergeRange = targetSheet.getRange(r + 2, mergeInfo.start, 1, mergeInfo.end - mergeInfo.start + 1);
        mergeRange.merge();
        mergeRange.setValue(table[r][mergeInfo.start - 1])
          .setBackground(mergeInfo.color)
          .setHorizontalAlignment('center')
          .setVerticalAlignment('middle')
          .setFontWeight('bold');
      }
    }
  }

  // Kategori başlıklarını A sütununda merge et ve stil uygula
  mergeHeaders.forEach(function(arr) {
    var rowIdx = arr[0], rowCount = arr[1];
    if (rowCount > 1) {
      var mergeRange = targetSheet.getRange(rowIdx, 1, rowCount, 1);
      mergeRange.merge();
      mergeRange.setValue(targetSheet.getRange(rowIdx, 1).getValue())
        .setHorizontalAlignment('center')
        .setVerticalAlignment('middle')
        .setFontWeight('bold')
        .setFontSize(12);
    } else if (rowCount === 1) {
      var cell = targetSheet.getRange(rowIdx, 1);
      cell.setValue(cell.getValue())
        .setHorizontalAlignment('center')
        .setVerticalAlignment('middle')
        .setFontWeight('bold')
        .setFontSize(12);
    }
  });

  // Tüm hücrelerde font ayarı
  var tableRows = table.length;
  var tableCols = colCount + 1;
  var range = targetSheet.getRange(2, 1, tableRows, tableCols);
  range.setFontSize(11)
      .setVerticalAlignment('middle')
      .setHorizontalAlignment('center');

  // Border'lar
  var bgColor = "#FFFFFF";
  var borderStyleThick = SpreadsheetApp.BorderStyle.SOLID_THICK;
  var fullRows = table.length + 1;
  var fullCols = colCount + 1;
  targetSheet.getRange(1, 1, fullRows, fullCols)
    .setBorder(
      true, true, true, true, true, true,
      bgColor,
      borderStyleThick
    );
  var borderColor = "#8C7A6B";
  targetSheet.getRange(1, 1, 1, colCount + 1)
    .setBorder(true, true, true, true, true, true, borderColor, SpreadsheetApp.BorderStyle.DOUBLE);

  for (var col = 2; col <= colCount + 1; col++) {
    targetSheet.getRange(1, col).setBorder(true, true, true, true, true, true, borderColor, SpreadsheetApp.BorderStyle.DOUBLE);
  }
  targetSheet.getRange(2, 2, table.length, colCount)
    .setBorder(null, true, null, true, null, null, borderColor, SpreadsheetApp.BorderStyle.DOUBLE);

  // Kategori bölümleri arasına çizgi
  mergeHeaders.forEach(function(arr, idx) {
    var rowIdx = arr[0], rowCount = arr[1];
    if (idx > 0) {
      targetSheet.getRange(rowIdx, 1, 1, colCount + 1)
        .setBorder(true, null, null, null, null, null, borderColor, SpreadsheetApp.BorderStyle.DOUBLE);
    }
    targetSheet.getRange(rowIdx + rowCount - 1, 1, 1, colCount + 1)
      .setBorder(null, null, true, null, null, null, borderColor, SpreadsheetApp.BorderStyle.DOUBLE);
  });
}

// ===================== PDF OLUŞTURMA ve MENÜ KODLARI =======================

function generatePrintablePDF() {
  const ss = SpreadsheetApp.getActive();
  const sheet = ss.getSheetByName('Data');

  const type = sheet.getRange("I2").getValue(); // "W" or "M"
  const startDate = new Date(sheet.getRange("J2").getValue());
  const endDate = new Date(sheet.getRange("K2").getValue());
  const printTrigger = sheet.getRange("L2").getValue();

  if (printTrigger !== "P") return;

  const isWeekly = (type === "W");
  const tempSheetName = "PRINT_VIEW";
  const existing = ss.getSheetByName(tempSheetName);
  if (existing) ss.deleteSheet(existing);

  const printSheet = ss.insertSheet(tempSheetName);
  const timezone = ss.getSpreadsheetTimeZone();
  const labels = [];
  const starts = [];
  const ends = [];

  if (isWeekly) {
    let current = new Date(startDate);
    current.setDate(current.getDate() - current.getDay() + 1); // Monday
    while (current <= endDate) {
      const weekStart = new Date(current);
      const weekEnd = new Date(current);
      weekEnd.setDate(weekEnd.getDate() + 6);
      labels.push(
        Utilities.formatDate(weekStart, timezone, "d MMM") + " - " +
        Utilities.formatDate(weekEnd, timezone, "d MMM")
      );
      starts.push(new Date(weekStart));
      ends.push(new Date(weekEnd));
      current.setDate(current.getDate() + 7);
    }
  } else {
    let year = startDate.getFullYear();
    let month = startDate.getMonth();
    while (new Date(year, month, 1) <= endDate) {
      const start = new Date(year, month, 1);
      const end = new Date(year, month + 1, 0);
      labels.push(Utilities.formatDate(start, timezone, "MMMM yyyy"));
      starts.push(start);
      ends.push(end);
      month++;
      if (month > 11) {
        year++;
        month = 0;
      }
    }
  }

  // 4'lük gruplarla sayfaları oluştur
  for (let i = 0; i < labels.length; i += 4) {
    const subset = labels.slice(i, i + 4);
    const headerRow = [isWeekly ? "WEEKS" : "MONTHS"].concat(subset);
    printSheet.appendRow(headerRow);
    for (let j = 0; j < 10; j++) {
      const row = [""];
      for (let k = 0; k < 4; k++) {
        row.push("");
      }
      printSheet.appendRow(row);
    }
    printSheet.appendRow([""]); // Boşluk satırı
  }

  // PDF oluştur ve Drive’a yükle (LANDSCAPE/A4)
  const url = ss.getUrl().replace(/edit$/, '') +
    'export?format=pdf&exportFormat=pdf&gid=' + printSheet.getSheetId() +
    '&size=A4&portrait=false&fitw=true&sheetnames=false&printtitle=false&pagenumbers=true&gridlines=false&fzr=false';

  const token = ScriptApp.getOAuthToken();
  const response = UrlFetchApp.fetch(url, {
    headers: {
      'Authorization': 'Bearer ' + token,
    }
  });

  const blob = response.getBlob().setName('Calendar_Print_' + new Date().toISOString().slice(0, 10) + '.pdf');
  const file = DriveApp.createFile(blob);

  SpreadsheetApp.getUi().alert("📄 PDF dosyası oluşturuldu.\n\nBuradan indirebilirsin:\n" + file.getUrl());

  // Temizlik
  ss.deleteSheet(printSheet);
  sheet.getRange("L2").clear(); // tetikleyici sıfırla
}

// Menüye özel komut
function onOpen() {
  const ui = SpreadsheetApp.getUi();
  ui.createMenu("📄 Takvim PDF")
    .addItem("PDF Oluştur ve Link Göster", "generatePrintablePDF")
    .addToUi();
}

// L2'e P yazınca otomatik PDF
function onEdit(e) {
  var sheet = e.range.getSheet();
  if (
    sheet.getName() === 'Data' &&
    e.range.getA1Notation() === 'L2' &&
    e.value &&
    e.value.toUpperCase() === 'P'
  ) {
    generatePrintablePDF();
  }
}
