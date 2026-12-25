/* Só para a prévia: escolhe entre a arte de hoje e as três opções com caracteres. Não vai para a main. */
(() => {
  const raiz = document.documentElement, NOMES = ['Hoje', '1. Recortados', '2. No lugar', '3. Em momentos'];
  const pedido = new URLSearchParams(location.search).get('caracteres');
  let atual = 3;
  try { atual = +(pedido ?? localStorage.getItem('previa-caracteres') ?? 3); localStorage.setItem('previa-caracteres', atual); } catch { /* sem armazenamento */ }
  raiz.dataset.caracteres = atual;
  addEventListener('DOMContentLoaded', () => {
    if (!document.querySelector('canvas[data-arte]')) return;
    const caixa = document.createElement('div');
    caixa.setAttribute('role', 'group'); caixa.setAttribute('aria-label', 'Opções da prévia');
    caixa.style.cssText = 'position:fixed;z-index:9999;left:50%;bottom:12px;transform:translateX(-50%);display:flex;gap:2px;max-width:calc(100vw - 16px);padding:4px;border-radius:999px;background:#1c2927;box-shadow:0 2px 14px rgba(0,0,0,.25)';
    NOMES.forEach((nome, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = nome;
      const pinta = () => { const sim = i === atual; b.setAttribute('aria-pressed', sim); b.style.cssText = `min-height:40px;padding:0 11px;border:0;border-radius:999px;white-space:nowrap;cursor:pointer;font:13px/1.2 Rosario,sans-serif;color:${sim ? '#1c2927' : '#faf9f6'};background:${sim ? '#faf9f6' : 'none'}`; };
      b.addEventListener('click', () => { atual = i; raiz.dataset.caracteres = i; try { localStorage.setItem('previa-caracteres', i); } catch { /* sem armazenamento */ } document.dispatchEvent(new Event('caracteres')); document.dispatchEvent(new Event('previa')); });
      document.addEventListener('previa', pinta); pinta(); caixa.append(b);
    });
    document.body.append(caixa);
  });
})();
