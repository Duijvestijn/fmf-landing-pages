// Registration for the fund idea pages: same HubSpot form and lead service as land/space-x.
(function () {
  var HUBSPOT = 'https://api.hsforms.com/submissions/v3/integration/submit/8515463/51ec588e-fc44-4ad9-9c78-d41dabae3490';
  var LEADS = 'https://worker.green-earth-platform.com/fmf-lead';
  var $ = function (id) { return document.getElementById(id); };
  var send = $('send'), err = $('err');
  var fund = location.pathname.split('/').pop().replace('.html', '');

  function val(id) { return $(id).value.trim(); }
  function answers() {
    var out = {};
    document.querySelectorAll('#fields fieldset').forEach(function (f) {
      var picked = Array.prototype.map.call(f.querySelectorAll('input:checked'), function (i) {
        return i.parentNode.textContent.trim();
      });
      if (picked.length) out[f.querySelector('legend').textContent.trim()] = picked.join('; ');
    });
    return out;
  }
  function utm() {
    var q = new URLSearchParams(location.search), o = {};
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'].forEach(function (k) { o[k] = q.get(k) || ''; });
    return o;
  }
  function post(url, body) {
    return fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { if (!r.ok) throw new Error(r.status); });
  }

  send.addEventListener('click', function () {
    err.textContent = '';
    var missing = ['fn', 'ln', 'em', 'co'].filter(function (id) { return !val(id); });
    if (missing.length) { err.textContent = 'Fill in your first name, last name, email and country.'; $(missing[0]).focus(); return; }
    if (!$('em').checkValidity()) { err.textContent = 'Check your email address.'; $('em').focus(); return; }
    if (!$('ack').checked || !$('con').checked) { err.textContent = 'Tick both boxes in section 8 to register.'; return; }
    send.disabled = true; send.textContent = 'Sending...';

    var u = utm();
    var fields = [['firstname', val('fn')], ['lastname', val('ln')], ['email', val('em')], ['phone', val('ph')]]
      .concat(Object.keys(u).map(function (k) { return [k, u[k]]; }))
      .map(function (p) { return { name: p[0], value: p[1] }; });
    var lead = Object.assign({
      firstName: val('fn'), lastName: val('ln'), email: val('em'), phone: val('ph'),
      country: val('co'), state: val('st'), comments: val('cm'), heardFrom: val('hear'),
      answers: answers(), acknowledged: true, consentToContact: true,
      source: 'ideas', fund: fund
    }, u);

    // The lead service is best effort; HubSpot decides whether registration succeeded.
    var extra = post(LEADS, lead).catch(function () {});
    post(HUBSPOT, { fields: fields, context: { pageUri: location.href, pageName: document.title } })
      .then(function () { $('fields').hidden = true; $('done').hidden = false; $('done').scrollIntoView(); })
      .catch(function () {
        send.disabled = false; send.textContent = 'Register nonbinding interest';
        err.textContent = 'Your registration did not go through. Please try again.';
      });
  });
})();
