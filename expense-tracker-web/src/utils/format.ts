export const euro = (n: number) =>
  n.toLocaleString("it-IT", { style: "currency", currency: "EUR" });

// "sv-SE" restituisce la data locale nel formato AAAA-MM-GG
export const today = () => new Date().toLocaleDateString("sv-SE");