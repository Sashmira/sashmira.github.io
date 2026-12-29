/* SpeakMalayalam analytics helpers (loaded site-wide, deferred).
   1) Key-event tracking for bookings and contact.
   2) Cookie banner for visitors in Europe (GDPR) who have not chosen yet.
   Consent defaults + bot exclusion run inline in <head> before gtag.js. */
(function () {
  function ev(name, params) { try { if (window.gtag) gtag('event', name, params || {}); } catch (e) {} }

  // --- 1. Booking / contact events ---
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var h = a.getAttribute('href') || '';
    if (/calendly\.com/i.test(h)) ev('book_lesson', { method: 'calendly', link_url: h });
    else if (/paypal\.me|paypal\.com/i.test(h)) ev('begin_checkout', { method: 'paypal', link_url: h, page: location.pathname });
    else if (/wa\.me|whatsapp\.com/i.test(h)) ev('whatsapp_click', { link_url: h, page: location.pathname });
    else if (/^mailto:/i.test(h)) ev('email_click', { page: location.pathname });
    else if (/udemy\.com\/course\//i.test(h)) ev('udemy_click', { link_url: h, course: ((h.match(/course\/([^\/?#]+)/) || [])[1] || ''), coupon: /couponCode=/i.test(h) ? 'yes' : 'no', page: location.pathname });
    else if (/book-malayalam-trial-lesson|#book$|#direct$/i.test(h)) ev('book_cta_click', { link_url: h, page: location.pathname });
  }, true);

  document.addEventListener('submit', function (e) {
    var f = e.target; if (!f || f.tagName !== 'FORM') return;
    var act = f.getAttribute('action') || '';
    if (f.id === 'bookForm' || /trial-lesson|book-malayalam/i.test(location.pathname) || /bform|booking/i.test(f.className || '')) {
      ev('book_lesson', { method: 'form', page: location.pathname });
    } else if (/formsubmit\.co/i.test(act)) {
      var subj = f.querySelector('input[name="_subject"]');
      if (subj && /starter pack/i.test(subj.value || '')) {
        ev('sign_up', { method: 'starter_pack', page: location.pathname });
        // Also add the subscriber to MailerLite (Website Free Guide Signup form -> welcome sequence).
        // The homepage has its own handler (window.smMailerLite); skip there to avoid a double post.
        if (typeof window.smMailerLite !== 'function') {
          try {
            var em = (f.querySelector('input[type=email],input[name=email]') || {}).value;
            if (em) {
              var fd = new FormData();
              fd.append('fields[email]', em);
              fd.append('ml-submit', '1');
              fd.append('anticsrf', 'true');
              fetch('https://assets.mailerlite.com/jsonp/2430406/forms/190157557696824411/subscribe', { method: 'POST', body: fd, mode: 'no-cors', keepalive: true });
            }
          } catch (e2) {}
        }
      }
      else ev('contact_form_submit', { page: location.pathname });
    } else if (/ml-block-form|mailerlite/i.test((f.className || '') + ' ' + act)) {
      ev('sign_up', { method: 'mailerlite', page: location.pathname });
    }
  }, true);

  // Booking-page view (funnel step before a paid lesson request)
  if (/book-malayalam-trial-lesson/i.test(location.pathname)) ev('booking_page_view', { page: location.pathname });

  // --- 2. Cookie banner for Europe-based visitors without a stored choice ---
  var choice = null; try { choice = localStorage.getItem('rrn_consent'); } catch (e) {}
  var tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
  if (choice || document.getElementById('rrn-consent') || !/^Europe\//.test(tz)) return;
  window.rrnConsent = window.rrnConsent || function (state) {
    try { gtag('consent', 'update', { ad_storage: state, analytics_storage: state, ad_user_data: state, ad_personalization: state }); } catch (e) {}
    try { localStorage.setItem('rrn_consent', state); } catch (e) {}
    var b = document.getElementById('rrn-consent'); if (b) b.style.display = 'none';
  };
  var d = document.createElement('div');
  d.id = 'rrn-consent'; d.setAttribute('role', 'region'); d.setAttribute('aria-label', 'Cookie choice');
  d.style.cssText = 'position:fixed;left:0;right:0;bottom:0;background:#0E2240;color:#fff;padding:14px 18px;font:14px system-ui;z-index:9999;display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap';
  d.innerHTML = '<span>We use cookies for analytics and ads. You can accept or decline. <a href="/privacy.html" style="color:#c9a24b">Privacy</a></span><span><button type="button" data-c="granted" style="background:#c9a24b;border:0;padding:8px 14px;border-radius:6px;font-weight:700;cursor:pointer">Accept</button><button type="button" data-c="denied" style="background:transparent;border:1px solid #fff;color:#fff;padding:8px 14px;border-radius:6px;margin-left:6px;cursor:pointer">Decline</button></span>';
  d.addEventListener('click', function (e) { var c = e.target.getAttribute && e.target.getAttribute('data-c'); if (c) window.rrnConsent(c); });
  document.body.appendChild(d);
})();

/* SM_NY_BANNER_START: New Year Udemy offer banner on every page. Hides itself after 29 Jan 2027 (IST). Remove this block on 29 Jan. */
(function () {
  var END = Date.parse('2027-01-30T00:00:00+05:30');
  if (Date.now() >= END) { try { var o = document.querySelectorAll('.sm-offer-ny'); for (var i = 0; i < o.length; i++) o[i].parentNode.removeChild(o[i]); } catch (e) {} return; }
  try { if (sessionStorage.getItem('sm_ny_closed') === '1') return; } catch (e) {}
  if (document.getElementById('sm-ny-banner')) return;
  var url = 'https://www.udemy.com/course/everyday-spoken-malayalam-a0-a1-speak-from-day-one/?couponCode=NEWYEAR2027';
  var b = document.createElement('div');
  b.id = 'sm-ny-banner'; b.setAttribute('role', 'region'); b.setAttribute('aria-label', 'New Year offer');
  b.style.cssText = 'background:#0E2240;color:#fff;font:600 14.5px/1.5 Arial,sans-serif;padding:9px 44px 9px 14px;text-align:center;position:relative;border-bottom:3px solid #C9A84C;z-index:101';
  b.innerHTML = 'New Year offer: Spoken Malayalam courses by Reshmi R Nair, just $12.99 each \u2014 ends 29 Jan <a href="' + url + '" target="_blank" rel="nofollow sponsored noopener" style="display:inline-block;margin:2px 0 2px 8px;background:#C9A84C;color:#0E2240;padding:4px 14px;border-radius:999px;text-decoration:none;font-weight:700">\u2192 Start here</a><button type="button" aria-label="Close offer banner" style="position:absolute;right:6px;top:50%;transform:translateY(-50%);background:none;border:0;color:#fff;font-size:22px;line-height:1;cursor:pointer;padding:6px">\u00d7</button>';
  b.querySelector('button').addEventListener('click', function () { if (b.parentNode) b.parentNode.removeChild(b); try { sessionStorage.setItem('sm_ny_closed', '1'); } catch (e) {} });
  var h = document.querySelector('header');
  if (h && h.parentNode) h.parentNode.insertBefore(b, h); else document.body.insertBefore(b, document.body.firstChild);
})();
/* SM_NY_BANNER_END */
