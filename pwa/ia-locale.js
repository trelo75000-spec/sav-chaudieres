// Appels à Claude avec la clé API du technicien, directement depuis son téléphone.
import Anthropic from '@anthropic-ai/sdk';

const MODELES = {
  // si le modèle décline à tort, un autre modèle répond (option absente sur Haiku)
  precis: { model: 'claude-opus-5-6', betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' },
  eco: { model: 'claude-haiku-5-5' },
};
const erreur = (code, text = '') => Object.assign(new Error(code), { code, text });

// Réduit la photo et la convertit en JPEG (le téléphone produit souvent des images de 4 Mo et plus)
async function image(blob) {
  let bmp;
  try { bmp = await createImageBitmap(blob); } catch { throw erreur('image_rejected'); }
  const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  return { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: c.toDataURL('image/jpeg', 0.85).split(',')[1] } };
}

function traduire(e, text) {
  if (e.code) return e;
  if (e instanceof Anthropic.APIUserAbortError) return erreur('cancelled', text);
  if (e instanceof Anthropic.AuthenticationError || e instanceof Anthropic.PermissionDeniedError) return erreur('bad_key', text);
  if (e instanceof Anthropic.RateLimitError) return erreur('rate_limited', text);
  if (e instanceof Anthropic.BadRequestError) return erreur(/credit balance/i.test(e.message) ? 'no_credit' : /too long/i.test(e.message) ? 'prompt_too_large' : /image/i.test(e.message) ? 'image_rejected' : 'bad_request', text);
  if (e instanceof Anthropic.APIConnectionError) return erreur('offline', text);
  return erreur('unknown', text);
}

export async function demander(apiKey, demande, { images = [], signal, onText, mode = 'precis' } = {}) {
  const client = new Anthropic({ apiKey, dangerouslyAllowBrowser: true });
  let messages = typeof demande === 'string' ? [{ role: 'user', content: demande }] : demande;
  let text = '';
  try {
    if (images.length) {
      const blocs = await Promise.all(images.map(image));
      const fin = messages.at(-1);
      messages = [...messages.slice(0, -1), { role: 'user', content: [...blocs, { type: 'text', text: fin.content }] }];
    }
    const flux = client.beta.messages.stream({
      ...MODELES[mode],
      max_tokens: 64000,
      output_config: { effort: 'medium' },
      messages,
    }, { signal });
    flux.on('text', t => { text += t; onText?.({ text }); });
    const r = await flux.finalMessage();
    if (r.stop_reason === 'refusal') throw erreur('refused', text);
    return { text };
  } catch (e) { throw traduire(e, text); }
}
