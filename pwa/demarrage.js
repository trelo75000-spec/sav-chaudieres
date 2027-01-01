// Application installée : remplace l'accès à Claude fourni par claude.ai, et active le mode hors ligne.
// Le code de src/js appelle toujours window.claude.use('sample'), sans savoir où il tourne.
{
  const CLE = 'dc-ia-cle';
  const lire = () => { try { return localStorage.getItem(CLE) || ''; } catch { return ''; } };
  const sample = async (demande, options = {}) => {
    const cle = lire();
    if (!cle) throw Object.assign(new Error('no_key'), { code: 'no_key' });
    let m;
    try { m = await import('./ia-locale.js'); } catch { throw Object.assign(new Error('offline'), { code: 'offline' }); }
    return m.demander(cle, demande, options);
  };
  sample.limits = async () => ({ images: { maxCount: 5 } });
  window.claude = { use: async nom => nom === 'sample' ? sample : null };

  addEventListener('DOMContentLoaded', () => {
    const $ = i => document.getElementById(i);
    const etat = t => { $('ia_kmsg').textContent = t || (lire() ? 'Une clé est enregistrée sur ce téléphone.' : 'Aucune clé enregistrée.'); };
    $('ia_reg').open = !lire();
    etat();
    $('ia_save').onclick = () => {
      const v = $('ia_key').value.trim();
      if (!/^sk-ant-\S{10,}$/.test(v)) return etat('Cette clé n\'a pas le bon format : elle commence par « sk-ant- ».');
      try { localStorage.setItem(CLE, v); } catch { return etat('Enregistrement impossible sur ce navigateur.'); }
      $('ia_key').value = ''; etat('Clé enregistrée.');
    };
    const lien = $('pa_u').href, dit = t => { $('pa_m').textContent = t; };
    $('pa_s').hidden = !navigator.share;
    $('pa_s').onclick = async () => {
      try { await navigator.share({ title: 'S.A.V Chaudière', text: 'Application de dépannage de chaudières', url: lien }); }
      catch (e) { if (e.name !== 'AbortError') dit('Partage impossible ici : copiez le lien.'); }
    };
    $('pa_c').onclick = async () => { try { await navigator.clipboard.writeText(lien); dit('Lien copié.'); } catch { dit('Copie refusée : appuyez longuement sur le lien.'); } };
    $('ia_del').onclick = () => { try { localStorage.removeItem(CLE); } catch {} etat('Clé supprimée de ce téléphone.'); };
  });

  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
  navigator.storage?.persist?.(); // évite que le téléphone efface les fiches clients quand il manque de place
}
