// Stato temporaneo dell'interfaccia (non viene salvato)
export const ui = {
  tab: 'hero',
  zone: 1,
  filter: 'all',
  sort: 'rarity',
  create: { name: '', element: null, subclass: null, look: null, aura: 'element', title: '' },
};

export const freshCreate = () => ({ name: '', element: null, subclass: null, look: null, aura: 'element', title: '' });
