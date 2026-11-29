// Date utilities for ShopLedger (Indian DD/MM/YYYY format)

function pad2(n) {
  return ('0' + n).slice(-2);
}

function parseDateParts(str) {
  if (!str) return null;
  var s = String(str).trim();
  var parts;

  if (s.indexOf('-') !== -1) {
    parts = s.split('-');
    if (parts.length === 3) {
      return { year: Number(parts[0]), month: Number(parts[1]), day: Number(parts[2]) };
    }
  }

  parts = s.split('/');
  if (parts.length === 3) {
    return { year: Number(parts[2]), month: Number(parts[1]), day: Number(parts[0]) };
  }

  return null;
}

exports.today = function () {
  var d = new Date();
  return pad2(d.getDate()) + '/' + pad2(d.getMonth() + 1) + '/' + d.getFullYear();
};

// Added for date-picker filtering (Vikram, Oct 2021)
// Accepts either DD/MM/YYYY or YYYY-MM-DD and returns a sortable YYYY-MM-DD key
exports.normalizeDateKey = function (str) {
  var parts = parseDateParts(str);
  if (!parts) return '';
  return parts.year + '-' + pad2(parts.month) + '-' + pad2(parts.day);
};

exports.getFiscalYear = function (dateStr) {
  var parts = parseDateParts(dateStr);
  if (!parts) return 'FY21-22';
  var month = parts.month;
  var year = parts.year;
  if (month >= 4) {
    return 'FY' + String(year).slice(-2) + '-' + String(year + 1).slice(-2);
  }
  return 'FY' + String(year - 1).slice(-2) + '-' + String(year).slice(-2);
};
