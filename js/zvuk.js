// Zvuk čeka odobrenje: sajt je zasad nečujan, a sve igre zovu ove iste funkcije.
// Kad muzika i efekti budu odobreni, ovde dolazi zvuk.js iz foldera frully-zvuk.
const nista = () => {};
export const zvuk = new Proxy({ dostupan: false, muzika: false, tiho: true, naPromenu: () => nista, naUdar: () => nista }, { get: (o, k) => k in o ? o[k] : nista });
