// mongosh --file viasul_gerador.js
const RA = 241830992; // <<< RA do aluno (somente dígitos, sem zeros à esquerda)
if (!RA) throw new Error("Defina o RA");
function mulberry32(a) {
  return function () {
    a |= 0;
    a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(RA + 31337);
const ri = (n) => Math.floor(rand() * n);
const pick = (a) => a[ri(a.length)];
const PATIOS = ["P1", "P2", "P3", "P4", "P5"];
const CARGAS = ["Soja", "Milho", "Fertilizante", "Combustivel"];
const OPERACOES = ["embarque", "desembarque", "triagem", "pesagem", "manutencao"];
const ETIQUETAS = ["graos", "perigoso", "alto_valor", "prioritario", "fiscalizacao", "granel", 
"lacre_rompido", "baldeacao", "exportacao", "mercado_interno", "sobrepeso", "refrigerado"];
const PALAVRAS = ["engate", "trilho", "patio", "desvio", "balanca", "moega", "locomotiva", "freio", 
"sinalizacao", "vistoria", "atraso", "liberado"];
const CARGA_ALVO = CARGAS[(RA + Math.floor(RA / 10)) % 4];
const PATIO_ALVO = PATIOS[(Math.floor(RA / 11) + (RA % 7)) % 5];
const DATA_CORTE = new Date(Date.UTC(2026, 2 + ((RA + Math.floor(RA / 100)) % 5), 1));
const PONTO_LAT = -23.33 + (((RA + 17) % 50) / 1000);
const PONTO_LON = -51.18 + (((Math.floor(RA / 5) + 13) % 50) / 1000);
db = db.getSiblingDB("viasul");
db.despachos.drop();
db.telemetria.drop();
const INICIO = Date.UTC(2026, 0, 1);
const TOTAL = 400000;
for (let i = 0; i < TOTAL; i += 20000) {
  const lote = [];
  for (let j = i; j < Math.min(i + 20000, TOTAL); j++) {
    const etiquetas = Array.from({ length: 1 + ri(3) }, () => pick(ETIQUETAS));
    const palavras = Array.from({ length: 8 }, () => pick(PALAVRAS));
    if (ri(500) === 0) palavras.push("avaria");
    lote.push({
      vagao: "VAG" + String(ri(60000)).padStart(5, "0"),
      operacao: pick(OPERACOES),
      patio: pick(PATIOS),
      carga: pick(CARGAS),
      peso_kg: 15000 + ri(65000),
      registrado_em: new Date(INICIO + ri(300 * 86400000)),
      coordenada: { type: "Point", coordinates: [-51.18 + rand() * 0.05, -23.33 + rand() * 0.05] },
      etiquetas: etiquetas,
      observacao: palavras.join(" ")
    });
  }
  db.despachos.insertMany(lote, { ordered: false });
}
const telemetria = [];
for (let i = 0; i < 100000; i++) {
  telemetria.push({
    equipamento: "EQP" + ri(500),
    severidade: pick(["baixa", "media", "alta"]),
    coletado_em: new Date(INICIO + ri(300 * 86400000)).toISOString()
  });
}
db.telemetria.insertMany(telemetria, { ordered: false });
const aut = db.despachos.aggregate([
  { $match: { carga: CARGA_ALVO, patio: PATIO_ALVO } },
  { $group: { _id: null, n: { $sum: 1 }, kg: { $sum: "$peso_kg" } } }
]).toArray()[0];
print("=== PARÂMETROS DA SUA PROVA SUBSTITUTIVA ===");
print("CARGA_ALVO    : " + CARGA_ALVO);
print("PATIO_ALVO    : " + PATIO_ALVO);
print("DATA_CORTE    : " + DATA_CORTE.toISOString().slice(0, 10));
print("OCORRENCIA (formato Google Maps 'lat, lon'): " + PONTO_LAT.toFixed(4) + ", " + 
PONTO_LON.toFixed(4));
print("CÓDIGO DE AUTENTICIDADE: VS-" + RA + "-" + aut.n + "-" + (aut.kg % 99983));