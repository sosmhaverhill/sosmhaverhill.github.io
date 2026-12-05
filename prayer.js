(function () {
  var form = document.getElementById('prayer-form');
  if (!form) return;

  var ENDPOINT = 'https://formsubmit.co/ajax/swordofthespirit04@gmail.com';
  var PHONE = '(978) 853-1334';
  var nameInput = document.getElementById('prayer-name');
  var phoneInput = document.getElementById('prayer-phone');
  var emailInput = document.getElementById('prayer-email');
  var messageInput = document.getElementById('prayer-message');
  var messageReq = document.getElementById('prayer-message-req');
  var privateWrap = document.getElementById('prayer-private-wrap');
  var privateInput = document.getElementById('prayer-private');
  var honeyInput = document.getElementById('prayer-honey');
  var statusEl = document.getElementById('prayer-status');
  var submitBtn = form.querySelector('.prayer-submit');
  var intentInputs = form.querySelectorAll('input[name="I\'d like"]');

  function intent() {
    var picked = form.querySelector('input[name="I\'d like"]:checked');
    return picked ? picked.value : 'Prayer';
  }

  function isPrayer() {
    return intent() === 'Prayer';
  }

  function showStatus(text, kind) {
    statusEl.hidden = !text;
    statusEl.textContent = text || '';
    statusEl.classList.toggle('is-ok', kind === 'ok');
    statusEl.classList.toggle('is-error', kind === 'error');
  }

  function setInvalid(el, on) {
    if (!el) return;
    el.classList.toggle('is-invalid', !!on);
    el.setAttribute('aria-invalid', on ? 'true' : 'false');
  }

  function syncIntent() {
    var prayer = isPrayer();
    messageInput.required = prayer;
    messageReq.textContent = prayer ? '(required)' : '(optional)';
    privateWrap.hidden = !prayer;
    if (!prayer) privateInput.checked = false;
  }

  intentInputs.forEach(function (input) {
    input.addEventListener('change', syncIntent);
  });
  syncIntent();

  function digits(value) {
    return String(value || '').replace(/\D/g, '');
  }

  function validEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value).trim());
  }

  function validate() {
    var name = nameInput.value.trim();
    var phone = phoneInput.value.trim();
    var email = emailInput.value.trim();
    var message = messageInput.value.trim();
    var ok = true;
    var firstBad = null;

    setInvalid(nameInput, false);
    setInvalid(phoneInput, false);
    setInvalid(emailInput, false);
    setInvalid(messageInput, false);

    if (!name) {
      setInvalid(nameInput, true);
      ok = false;
      firstBad = firstBad || nameInput;
    }

    var hasContact = false;
    if (phone) {
      if (digits(phone).length < 10) {
        setInvalid(phoneInput, true);
        ok = false;
        firstBad = firstBad || phoneInput;
      } else hasContact = true;
    }
    if (email) {
      if (!validEmail(email)) {
        setInvalid(emailInput, true);
        ok = false;
        firstBad = firstBad || emailInput;
      } else hasContact = true;
    }
    if (!phone && !email) {
      setInvalid(phoneInput, true);
      setInvalid(emailInput, true);
      ok = false;
      firstBad = firstBad || phoneInput;
    } else if (!hasContact && !phone && email) {
      firstBad = firstBad || emailInput;
    }

    if (isPrayer() && !message) {
      setInvalid(messageInput, true);
      ok = false;
      firstBad = firstBad || messageInput;
    }

    if (!ok) {
      var msg = 'Please fill in your name and a way to reach you.';
      if (name && !phone && !email) msg = 'Please leave a phone number or an email so we can reach you.';
      else if (name && phone && digits(phone).length < 10 && !email) msg = 'Please enter a phone number with at least 10 digits, or an email.';
      else if (name && email && !validEmail(email) && !phone) msg = 'Please enter a valid email, or a phone number.';
      else if (isPrayer() && !message) msg = 'Please write your prayer request.';
      showStatus(msg, 'error');
      if (firstBad) firstBad.focus();
    }
    return ok;
  }

  ['input', 'blur'].forEach(function (evt) {
    [nameInput, phoneInput, emailInput, messageInput].forEach(function (el) {
      el.addEventListener(evt, function () {
        if (!statusEl.hidden && statusEl.classList.contains('is-error')) {
          /* Keep the message until the next submit, but clear the red outline as they fix it. */
          if (el === nameInput && el.value.trim()) setInvalid(el, false);
          if (el === messageInput && el.value.trim()) setInvalid(el, false);
          if ((el === phoneInput || el === emailInput) && (phoneInput.value.trim() || emailInput.value.trim())) {
            if (!phoneInput.value.trim() || digits(phoneInput.value).length >= 10) setInvalid(phoneInput, false);
            if (!emailInput.value.trim() || validEmail(emailInput.value)) setInvalid(emailInput, false);
          }
        }
      });
    });
  });

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    showStatus('', '');
    if (honeyInput && honeyInput.value) {
      showStatus('Thank you. We received your request and will be praying for you.', 'ok');
      form.reset();
      syncIntent();
      return;
    }
    if (!validate()) return;

    var prayer = isPrayer();
    var payload = {
      Name: nameInput.value.trim(),
      Phone: phoneInput.value.trim() || '—',
      Email: emailInput.value.trim() || '—',
      "I'd like": intent(),
      Message: messageInput.value.trim() || '—',
      'Please keep my prayer request private': prayer && privateInput.checked ? 'Yes' : 'No',
      _subject: 'New prayer / info request from the website',
      _template: 'table',
      _captcha: 'false',
      _honey: ''
    };

    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending…';

    fetch(ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify(payload)
    }).then(function (res) {
      return res.json().then(function (data) {
        return { res: res, data: data };
      }).catch(function () {
        return { res: res, data: null };
      });
    }).then(function (result) {
      var data = result.data || {};
      var ok = result.res.ok && String(data.success) !== 'false';
      if (!ok) throw new Error('submit failed');
      var thanks = prayer
        ? 'Thank you. We received your request and will be praying for you.'
        : 'Thank you. We received your request and will be in touch soon.';
      showStatus(thanks, 'ok');
      form.reset();
      syncIntent();
      setInvalid(nameInput, false);
      setInvalid(phoneInput, false);
      setInvalid(emailInput, false);
      setInvalid(messageInput, false);
    }).catch(function () {
      showStatus(
        'We couldn\u2019t send your request just now. Please try again, or call the church at ' + PHONE + '.',
        'error'
      );
    }).then(function () {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Send request';
    });
  });
})();
