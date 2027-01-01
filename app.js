// ============================================================
// Island Pickleball — site behavior
// 1. Mobile navigation
// 2. Form engine — submits to Formspree (see README "Forms setup")
// ============================================================

// ------------------------------------------------------------
// FORM CONFIGURATION — the only file you need to edit.
// Create your forms at https://formspree.io (one per service),
// then paste each form's ID below (the part after /f/ in the
// form's endpoint URL, e.g. "xqkrgzzz").
// Leave a value as REPLACE_ME and that form will show a friendly
// "not yet live" message instead of silently failing.
// ------------------------------------------------------------
// One Formspree form receives every form on the site; each email's
// subject line says which form it came from. Paste the form's ID
// (the part after /f/ in its endpoint URL) below.
var FORMSPREE_ID = 'moewndnn';
var FORMSPREE_URL = 'https://formspree.io/f/' + FORMSPREE_ID;
var FORM_ENDPOINTS = {
  contact:    FORMSPREE_URL,
  court:      FORMSPREE_URL,
  coaching:   FORMSPREE_URL,
  academy:    FORMSPREE_URL,
  tournament: FORMSPREE_URL,
  escapes:    FORMSPREE_URL
};
var FORM_SUBJECTS = {
  contact:    'Website: general message',
  court:      'Website: court project inquiry',
  coaching:   'Website: lesson request',
  academy:    'Website: Academy registration',
  tournament: 'Website: tournament notification signup',
  escapes:    'Website: Escapes interest'
};

// ------------------------------------------------------------
// PAYMENT SETTINGS — Venmo, lesson rates and Stripe links.
// ------------------------------------------------------------
// Venmo username, without the @. Used for every Venmo button and
// QR code on the site (pay.html and the Academy confirmation step).
var VENMO_HANDLE = 'David-Kane-SJI';

// Lesson rates for pay.html, in dollars, matching the Stripe links.
// Group rates are PER PLAYER: each player pays their own share.
// Leave a rate as null and its button opens Venmo without an amount
// (the client types it in).
var LESSON_RATES = {
  private: 80,   // 1 hour, 1 player
  semi: 45,      // 1 hour, 2 players, per player
  trio: 35,      // 1 hour, 3 players, per player
  group: 30,     // 1 hour, 4 players, per player
  clinic: 30     // 1 hour, weekly Tuesday / Thursday clinic, per player
};
var PER_PLAYER = { semi: true, trio: true, group: true, clinic: true };

// Academy tracks. Payment is NOT collected while dates are TBA:
// after registering, families see "nothing to pay today".
// Set ACADEMY_PAYMENTS_OPEN to true once dates are announced and the
// confirmation step will show the Venmo button and QR for their track.
// Preview it any time with academy.html?payment-preview=standard (or pro).
var ACADEMY_PAYMENTS_OPEN = false;
var ACADEMY_RATES = { standard: 179, pro: 269 };

// Optional card / Apple Pay backup: Stripe Payment Links
// (Stripe Dashboard > Payment Links > + New). Paste a URL to show a
// "Pay with card or Apple Pay" button; leave blank to hide it.
// Each lesson on pay.html gets a "Card or Apple Pay" button once its
// link is set. "lessons" (optional) is a pay-what-you-owe link shown
// under "Another amount".
var STRIPE_LINKS = {
  lessons: '',   // optional: link where the customer chooses the amount
  private: 'https://buy.stripe.com/14A00i5TW3oG9dBeyY0RG02',  // 1 hour, 1 player
  semi: 'https://buy.stripe.com/9B6cN48246AS1L93Uk0RG03',     // 1 hour, 2 players
  trio: 'https://buy.stripe.com/14A9AS6Y08J0blJ8aA0RG07',     // 1 hour, 3 players
  group: 'https://buy.stripe.com/7sY5kCbeg9N43ThduU0RG06',    // 1 hour, 4 players
  clinic: 'https://buy.stripe.com/7sY5kCbeg9N43ThduU0RG06',   // weekly clinic, 1 hour: same $30 link as the 4-player lesson
  standard: '',  // Academy Standard Entry, $179
  pro: ''        // Academy Pro Tier, $269
};

var PAY_ITEMS = {
  private:  { label: 'Private lesson',      note: 'Island Pickleball Private Lesson' },
  semi:     { label: 'Semi-private lesson', note: 'Island Pickleball Semi-Private Lesson' },
  trio:     { label: '3-and-Me lesson',     note: 'Island Pickleball 3-and-Me Lesson' },
  group:    { label: 'Private Foursome',    note: 'Island Pickleball Private Foursome' },
  clinic:   { label: 'Weekly clinic',       note: 'Island Pickleball Weekly Clinic' },
  custom:   { label: 'Lesson',              note: 'Island Pickleball Lesson' },
  standard: { label: 'Academy Standard Entry', note: 'Island Pickleball Academy - Standard' },
  pro:      { label: 'Academy Pro Tier',    note: 'Island Pickleball Academy - Pro Tier' }
};

function payAmount(item) {
  if (item === 'standard' || item === 'pro') return ACADEMY_RATES[item];
  return LESSON_RATES[item] || null;
}

function venmoUrl(item) {
  var amount = payAmount(item);
  var q = 'txn=pay';
  if (amount) q += '&amount=' + amount;
  q += '&note=' + encodeURIComponent(PAY_ITEMS[item].note);
  return 'https://venmo.com/u/' + encodeURIComponent(VENMO_HANDLE) + '?' + q;
}



(function () {
  // ============ Mobile nav ============
  var burger = document.querySelector('.burger');
  var mobileNav = document.querySelector('.mobile-nav');
  if (burger && mobileNav) {
    burger.addEventListener('click', function () {
      var open = burger.getAttribute('aria-expanded') === 'true';
      burger.setAttribute('aria-expanded', String(!open));
      mobileNav.setAttribute('data-open', String(!open));
      var label = burger.querySelector('.burger__label');
      if (label) label.textContent = open ? 'Menu' : 'Close';
    });
  }

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ============ Academy: track buttons scroll to the form and pick the track ============
  document.querySelectorAll('[data-pick-tier]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      var select = document.getElementById('tier');
      var target = document.getElementById('register-form');
      if (!select || !target) return;
      e.preventDefault();
      select.value = link.getAttribute('data-pick-tier');
      select.dispatchEvent(new Event('change', { bubbles: true }));
      target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      if (history.replaceState) history.replaceState(null, '', '#register-form');
      var field = select.closest('.field');
      if (field) {
        field.classList.remove('field--picked');
        void field.offsetWidth; // restart the highlight animation
        field.classList.add('field--picked');
      }
    });
  });

  // ============ Links that preselect a form option ============
  // e.g. coaching.html?pick=clinic#book selects <option data-pick="clinic">.
  var picked = new URLSearchParams(location.search).get('pick');
  if (picked) {
    document.querySelectorAll('option[data-pick]').forEach(function (option) {
      if (option.getAttribute('data-pick') === picked) option.selected = true;
    });
  }

  // ============ Fields that only apply to one form option ============
  // <div class="field" data-show-for="clinic"> shows only while the
  // <option data-pick="clinic"> in the same form is selected.
  document.querySelectorAll('[data-show-for]').forEach(function (field) {
    var form = field.closest('form');
    var option = form && form.querySelector('option[data-pick="' + field.getAttribute('data-show-for') + '"]');
    if (!option) return;
    var sync = function () {
      field.hidden = !option.selected;
      // Disabled inputs are left out of the submission.
      field.querySelectorAll('input, select, textarea').forEach(function (i) { i.disabled = field.hidden; });
    };
    option.closest('select').addEventListener('change', sync);
    form.addEventListener('reset', function () { setTimeout(sync, 0); });
    window.addEventListener('pageshow', sync); // browsers can restore the choice on Back
    sync();
  });

  // ============ Venmo QR panels ============
  // Draws a QR code (via vendor/qrcode-generator.min.js) for a Venmo link.
  function drawQR(panel, item) {
    var target = panel.querySelector('[data-qr-target]');
    var caption = panel.querySelector('[data-qr-caption]');
    if (!target || typeof qrcode !== 'function') return;
    var qr = qrcode(0, 'M');
    qr.addData(venmoUrl(item));
    qr.make();
    target.innerHTML = qr.createSvgTag({ cellSize: 6, margin: 2, scalable: true });
    var amount = payAmount(item);
    if (caption) {
      caption.textContent = '@' + VENMO_HANDLE + ' · ' + PAY_ITEMS[item].label +
        (amount ? ' · $' + amount + (PER_PLAYER[item] ? ' per player' : '') : ' · enter the amount in Venmo');
    }
  }
  var wideScreen = window.matchMedia('(min-width: 768px)');
  function openQrOnDesktop(panel) { if (wideScreen.matches) panel.open = true; }

  document.querySelectorAll('[data-venmo-handle]').forEach(function (el) {
    el.textContent = '@' + VENMO_HANDLE;
  });

  // ============ Lesson payments (pay.html) ============
  var pay = document.querySelector('.pay');
  if (pay) {
    pay.querySelectorAll('.pay-tap[data-pay-item]').forEach(function (row) {
      var item = row.getAttribute('data-pay-item');
      var amount = payAmount(item);
      var venmo = row.querySelector('[data-pay-venmo]');
      if (venmo) venmo.href = venmoUrl(item);

      var rate = row.querySelector('[data-pay-rate]');
      if (rate && amount) {
        rate.textContent = '$' + amount;
        if (PER_PLAYER[item]) {
          var per = document.createElement('small');
          per.textContent = 'per player';
          rate.appendChild(per);
        }
      }
      var card = row.querySelector('[data-pay-card]');
      if (card && STRIPE_LINKS[item]) {
        card.href = STRIPE_LINKS[item];
        card.setAttribute('data-show', 'true');
      }
    });

    var panel = pay.querySelector('[data-qr-panel]');
    if (panel) {
      var chips = panel.querySelectorAll('[data-qr-item]');
      var pick = function (item) {
        chips.forEach(function (c) {
          c.setAttribute('aria-checked', c.getAttribute('data-qr-item') === item ? 'true' : 'false');
        });
        drawQR(panel, item);
      };
      chips.forEach(function (c) {
        c.addEventListener('click', function () { pick(c.getAttribute('data-qr-item')); });
      });
      pick('custom');
      openQrOnDesktop(panel);
    }

    var stripeWrap = document.getElementById('stripe-pay');
    var stripeBtn = document.getElementById('stripe-btn');
    if (stripeWrap && stripeBtn && STRIPE_LINKS.lessons) {
      stripeBtn.href = STRIPE_LINKS.lessons;
      stripeWrap.setAttribute('data-show', 'true');
    }
  }

  var previewTier = new URLSearchParams(location.search).get('payment-preview');
  if (previewTier === 'standard' || previewTier === 'pro') {
    revealAcademyPayment(previewTier, true);
  }

  // ============ Form engine ============
  // Messages stay hidden, even if the stylesheet fails to load, until shown here.
  function setShown(el, show) {
    if (!el) return;
    el.hidden = !show;
    el.setAttribute('data-show', show ? 'true' : 'false');
  }
  function showState(form, state) {
    var success = form.querySelector('.form__success');
    var error = form.querySelector('.form__error');
    var pending = form.querySelector('.form__pending');
    setShown(success, state === 'success');
    setShown(error, state === 'error');
    setShown(pending, state === 'pending');
    // The messages sit above the fields, so bring the result into view.
    var result = state === 'success' ? success : state === 'error' ? error : null;
    if (result) result.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
  }

  document.querySelectorAll('form[data-service]').forEach(function (form) {
    var service = form.getAttribute('data-service');
    var endpoint = FORM_ENDPOINTS[service];

    // Stamp the code-of-conduct signature date, if present
    var dateField = form.querySelector('input[name="conduct-date"]');
    if (dateField && !dateField.value) {
      dateField.value = new Date().toISOString().slice(0, 10);
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      // Not configured yet — fail gracefully with a human explanation
      if (!endpoint || endpoint.indexOf('REPLACE_ME') !== -1) {
        var unconfigured = form.querySelector('.form__unconfigured');
        if (unconfigured) {
          setShown(unconfigured, true);
          unconfigured.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        return;
      }

      var data = new FormData(form);
      if (FORM_SUBJECTS[service] && !data.get('_subject')) data.append('_subject', FORM_SUBJECTS[service]);
      var submitBtn = form.querySelector('button[type="submit"]');
      var original = submitBtn ? submitBtn.textContent : '';

      showState(form, 'pending');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending…';
      }

      fetch(endpoint, {
        method: 'POST',
        body: data,
        headers: { Accept: 'application/json' }
      })
        .then(function (res) {
          if (res.ok) {
            showState(form, 'success');
            form.reset();
            // Academy: reveal payment step after successful registration
            if (service === 'academy') {
              var tier = data.get('tier');
              revealAcademyPayment(tier);
            }
          } else {
            showState(form, 'error');
          }
        })
        .catch(function () {
          showState(form, 'error');
        })
        .then(function () {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = original;
          }
        });
    });
  });

  // Academy confirmation step, shown after a successful registration.
  // While dates are TBA (ACADEMY_PAYMENTS_OPEN = false) it only says
  // what happens next; once open it shows the Venmo link and QR code
  // for the chosen track, plus the Stripe link if one is set.
  function revealAcademyPayment(tier, preview) {
    var section = document.getElementById('academy-payment');
    if (!section) return;
    section.setAttribute('data-show', 'true');
    var open = (ACADEMY_PAYMENTS_OPEN || preview) && (tier === 'standard' || tier === 'pro');
    var fallback = section.querySelector('.payment__fallback');
    var payOpen = section.querySelector('.payment__open');
    if (fallback) fallback.setAttribute('data-show', open ? 'false' : 'true');
    if (payOpen) payOpen.setAttribute('data-show', open ? 'true' : 'false');
    if (open) {
      var label = PAY_ITEMS[tier].label + ' — $' + ACADEMY_RATES[tier];
      var labelEl = section.querySelector('[data-academy-label]');
      if (labelEl) labelEl.textContent = label;
      var venmo = document.getElementById('academy-venmo');
      if (venmo) {
        venmo.href = venmoUrl(tier);
        venmo.textContent = 'Pay $' + ACADEMY_RATES[tier] + ' with Venmo';
      }
      var panel = section.querySelector('[data-qr-panel]');
      if (panel) { drawQR(panel, tier); openQrOnDesktop(panel); }
      var card = section.querySelector('.payment__btn');
      if (card) {
        var link = STRIPE_LINKS[tier];
        card.setAttribute('data-show', link ? 'true' : 'false');
        if (link) card.href = link;
      }
    }
    section.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
  }
})();
