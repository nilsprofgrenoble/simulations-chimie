// Vrais liens (<a href>) suivis par les moteurs de recherche, sans recharger la page quand on clique dessus.
// Ctrl/Cmd/Maj + clic et clic du milieu gardent leur effet habituel (nouvel onglet).
export const clicInterne = action => e => {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  action();
};
