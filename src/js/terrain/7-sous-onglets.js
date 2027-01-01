/* ---------- Segments (sous-onglets) ---------- */
function seg(btnAttr,paneAttr){const bs=[...document.querySelectorAll(`[${btnAttr}]`)];bs.forEach(b=>b.addEventListener('click',()=>{const v=b.getAttribute(btnAttr);bs.forEach(x=>x.classList.toggle('on',x===b));document.querySelectorAll(`[${paneAttr}]`).forEach(p=>p.hidden=p.getAttribute(paneAttr)!==v)}))}
seg('data-seg','data-sg');seg('data-pseg','data-ps');
