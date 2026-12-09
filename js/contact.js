(function () {
  'use strict';

  var form = document.getElementById('enquiry');
  if (!form) return;

  var errorMessage = document.getElementById('enquiry-error');
  var successMessage = document.getElementById('enquiry-done');
  var submitButton = form.querySelector('button[type="submit"]');
  var submitLabel = form.querySelector('[data-label]');

  form.addEventListener('submit', async function (event) {
    event.preventDefault();
    if (!form.reportValidity()) return;

    errorMessage.classList.add('hidden');
    errorMessage.textContent = '';
    submitButton.disabled = true;
    submitLabel.textContent = 'Sending...';

    var payload = Object.fromEntries(new FormData(form).entries());
    payload.consent = form.elements.consent.checked;

    try {
      var response = await fetch('/api/quotes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      var result;
      try {
        result = await response.json();
      } catch (error) {
        throw new Error('The server returned an invalid response. Please try again.');
      }
      if (!response.ok) {
        throw new Error(result.error || 'We could not send your enquiry. Please try again.');
      }

      form.classList.add('hidden');
      successMessage.classList.remove('hidden');
    } catch (error) {
      errorMessage.textContent = error.message || 'We could not send your enquiry. Please try again.';
      errorMessage.classList.remove('hidden');
    } finally {
      submitButton.disabled = false;
      submitLabel.textContent = 'Send enquiry';
    }
  });
})();
