// Menggantikan google.script.run supaya kod halaman tidak perlu diubah
(function () {
  async function send(fn, args) {
    // text/plain mengelakkan preflight CORS, yang tidak disokong Apps Script
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ fn: fn, args: args })
    });
    const out = await res.json();
    if (!out.ok) throw new Error(out.error);
    // Pautan tetamu (untuk QR) ialah alamat GitHub Pages
    if (fn === 'getEvent') out.data.url = new URL('./', location.href).href;
    return out.data;
  }

  function runner(ok, fail) {
    return new Proxy({}, {
      get: (_, key) => {
        if (key === 'withSuccessHandler') return f => runner(f, fail);
        if (key === 'withFailureHandler') return f => runner(ok, f);
        return (...args) => send(key, args).then(ok, fail);
      }
    });
  }

  window.google = { script: { get run() { return runner(() => {}, e => console.error(e)); } } };
})();
