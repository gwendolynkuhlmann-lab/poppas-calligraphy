// Contact form: sends through FormSubmit in the background so visitors stay on the page.
(function () {
  var form = document.getElementById('contact-form');
  if (!form) return;
  var topic = document.getElementById('topic');
  var subject = form.querySelector('input[name="_subject"]');
  var baseSubject = subject ? subject.value : '';
  // Links can preselect the topic: ?topic=original, commission, ink or supplies
  var wanted = { original: 'Asking about an Original', commission: 'Requesting a Commission', ink: 'Ink Order', supplies: 'Art Supply Order' }[new URLSearchParams(location.search).get('topic')];
  if (topic && wanted) topic.value = wanted;
  var status = document.getElementById('contact-status');
  var button = form.querySelector('button[type="submit"]');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    // Subject line tells Gail what it's about at a glance, e.g. "Ink Order: new message from the Bob's Ink Shop website"
    if (subject && topic && topic.value) subject.value = topic.value + ': ' + baseSubject.replace(/^New m/, 'new m');
    button.disabled = true;
    button.textContent = 'Sending…';
    status.textContent = '';
    fetch(form.action.replace('formsubmit.co/', 'formsubmit.co/ajax/'), {
      method: 'POST',
      headers: { 'Accept': 'application/json' },
      body: new FormData(form)
    })
      .then(function (r) { return r.json().then(function (d) { if (!r.ok || String(d.success) !== 'true') throw d; }); })
      .then(function () {
        form.reset();
        status.style.color = 'var(--color-accent-700)';
        status.textContent = "Thank you! Your message is on its way, and we'll write back soon.";
      })
      .catch(function (err) {
        var detail = err && err.message ? String(err.message) : '';
        status.style.color = '#9b2c2c';
        status.textContent = /activat/i.test(detail)
          ? 'Almost there: this form needs a one-time activation. A confirmation email has been sent to the inbox it delivers to.'
          : 'Sorry, something went wrong sending your message. Please try again in a moment.' + (detail ? ' (' + detail + ')' : '');
        console.error('Contact form error:', err);
      })
      .finally(function () {
        button.disabled = false;
        button.textContent = 'Send Message';
      });
  });
})();
