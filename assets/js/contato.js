/* MEND — formulário de contato
   Envio via FormSubmit (https://formsubmit.co), sem servidor próprio.
   IMPORTANTE: na primeira mensagem, o FormSubmit manda um e-mail de ativação
   para o endereço abaixo. É só clicar em "Activate Form" uma vez. */
(() => {
  const EMAIL = 'mend_designstudio@gmail.com';
  const ENDPOINT = `https://formsubmit.co/ajax/${EMAIL}`;

  // copiar e-mail
  document.querySelectorAll('[data-copy]').forEach(btn => btn.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(btn.dataset.copy); btn.textContent = 'Copiado!'; }
    catch (e) { btn.textContent = 'Selecione e copie'; }
    setTimeout(() => { btn.textContent = 'Copiar'; }, 1600);
  }));

  const form = document.getElementById('contact-form');
  if (!form) return;
  const card = form.closest('.form-card');
  const status = form.querySelector('.form-status');
  const submit = form.querySelector('[type="submit"]');

  const messages = {
    nome: 'Me diz seu nome, por favor.',
    email: 'Confira o e-mail — parece que falta alguma coisa.',
    mensagem: 'Escreve pelo menos uma frase sobre a ideia.',
  };
  const setError = (input, msg) => {
    const field = input.closest('.mend-field');
    const hint = field.querySelector('.mend-field__hint');
    field.classList.toggle('mend-field--error', !!msg);
    hint.hidden = !msg; hint.textContent = msg || '';
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    if (msg) { hint.id = hint.id || `hint-${input.name}`; input.setAttribute('aria-describedby', hint.id); }
  };
  const validate = () => {
    let first = null;
    ['nome', 'email', 'mensagem'].forEach(name => {
      const input = form.elements[name];
      const v = input.value.trim();
      let bad = !v || (name === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) || (name === 'mensagem' && v.length < 10);
      setError(input, bad ? messages[name] : '');
      if (bad && !first) first = input;
    });
    return first;
  };
  form.querySelectorAll('.mend-field__input').forEach(i => i.addEventListener('blur', () => { if (i.getAttribute('aria-invalid') === 'true') validate(); }));

  form.addEventListener('submit', async e => {
    e.preventDefault();
    status.textContent = ''; status.classList.remove('is-error');
    const bad = validate();
    if (bad) { bad.focus(); status.textContent = 'Falta pouco: confira os campos marcados.'; status.classList.add('is-error'); return; }
    if (form.elements._honey.value) return; // robô

    const data = Object.fromEntries(new FormData(form).entries());
    data._replyto = data.email;
    submit.disabled = true; status.textContent = 'Enviando…';
    try {
      const res = await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || json.success === 'false' || json.success === false) throw new Error(json.message || res.status);
      card.classList.add('is-sent');
      card.querySelector('.form-success').focus();
      form.reset();
    } catch (err) {
      status.classList.add('is-error');
      const subject = encodeURIComponent(`[Portfólio] ${data.assunto || 'Contato'} — ${data.nome}`);
      const body = encodeURIComponent(`${data.mensagem}\n\n${data.nome} · ${data.email}`);
      status.innerHTML = `Não consegui enviar agora. <a href="mailto:${EMAIL}?subject=${subject}&body=${body}">Mandar pelo seu e-mail</a>.`;
    } finally { submit.disabled = false; }
  });
})();
