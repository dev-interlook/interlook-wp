/**
 * Referral code capture for the booking forms.
 *
 * 1. When any page is opened with ?ref=CODE (also ?referral= / ?referral_code= / ?kode_referral=),
 *    the code is remembered for 30 days so it survives browsing before the visitor books.
 * 2. On booking pages, every input named "referral_code" (Contact Form 7 field) or with id
 *    "kodeReferral" (custom booking form) is pre-filled, unless the visitor already typed something.
 */
(function () {
  var STORAGE_KEY = 'interlook_referral_code';
  var TTL_MS = 30 * 24 * 60 * 60 * 1000;
  var QUERY_KEYS = ['ref', 'referral', 'referral_code', 'kode_referral'];
  var CODE_PATTERN = /^[A-Za-z0-9_-]{2,32}$/;
  var FIELD_SELECTOR = 'input[name="referral_code"], #kodeReferral';

  function readQueryCode() {
    var params = new URLSearchParams(window.location.search);
    for (var i = 0; i < QUERY_KEYS.length; i++) {
      var value = (params.get(QUERY_KEYS[i]) || '').trim();
      if (CODE_PATTERN.test(value)) {
        return value.toUpperCase();
      }
    }
    return '';
  }

  function remember(code) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ code: code, expires: Date.now() + TTL_MS }));
    } catch (e) { /* storage unavailable (private mode): prefill from the URL only */ }
  }

  function recall() {
    try {
      var stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (stored && stored.expires > Date.now() && CODE_PATTERN.test(stored.code)) {
        return stored.code;
      }
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) { /* ignore malformed or unavailable storage */ }
    return '';
  }

  function prefill(code) {
    var fields = document.querySelectorAll(FIELD_SELECTOR);
    for (var i = 0; i < fields.length; i++) {
      if (!fields[i].value) {
        fields[i].value = code;
      }
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    var code = readQueryCode();
    if (code) {
      remember(code);
    } else {
      code = recall();
    }
    if (code) {
      prefill(code);
    }
  });
})();
