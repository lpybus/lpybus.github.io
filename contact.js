(() => {
  const form = document.querySelector('#contact form');
  const button = form.querySelector('button');
  const feedback = document.querySelector('#feedback');
  let sending = false;
  let widget;

  for (const field of [form.elements.name, form.elements.message]) {
    field.addEventListener('input', () => {
      field.setCustomValidity(field.value.trim() ? '' : 'Please enter more than spaces.');
    });
  }

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (sending || form.elements.botcheck.checked) return;

    const data = new FormData(form);
    if (!data.get('h-captcha-response')) {
      feedback.textContent = 'Please complete verification first.';
      return;
    }
    sending = true;
    button.disabled = true;
    feedback.textContent = 'Sending…';
    for (const field of form.querySelectorAll('label > *')) field.readOnly = true;
    try {
      const response = await fetch(form.action, {
        method: 'POST', body: data, headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(20000)
      });
      if (!response.ok || !(await response.json()).success) throw new Error('Submission failed');
      form.reset();
      feedback.textContent = 'Thanks for getting in touch! Your message was sent.';
    } catch {
      feedback.textContent = 'Delivery couldn’t be confirmed. Please try again or contact me on LinkedIn.';
    } finally {
      sending = false;
      for (const field of form.querySelectorAll('label > *')) field.readOnly = false;
      hcaptcha.reset(widget);
    }
  });


  const script = document.createElement('script');
  feedback.textContent = '';
  function unavailable() {
    button.disabled = true;
    feedback.textContent = 'Verification unavailable. Please reload or reach me on LinkedIn.';
  }
  window.loadContactCaptcha = () => {
    const container = document.querySelector('#verification');
    container.hidden = false;
    // Shared public site key documented by Web3Forms for its free plan.
    widget = hcaptcha.render(container, {
      sitekey: '50b2fe65-b00b-4b9e-ad62-3ba471098be2',
      size: container.clientWidth < 310 ? 'compact' : 'normal',
      callback() {
        feedback.textContent = '';
        button.disabled = sending;
      },
      'expired-callback'() {
        button.disabled = true;
        feedback.textContent = 'Please verify again before sending.';
      },
      'error-callback': unavailable
    });
    feedback.textContent = 'Complete verification to send.';
  };
  // hCaptcha is a third-party download, so wait until someone starts filling in the form.
  form.addEventListener('focusin', () => {
    feedback.textContent = 'Loading verification…';
    document.head.append(script);
  }, {once:true});
  script.onerror = unavailable;
  script.src = 'https://js.hcaptcha.com/1/api.js?onload=loadContactCaptcha&render=explicit&recaptchacompat=off';
})();
