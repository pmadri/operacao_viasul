// mongosh --nodb --quiet --file malha_gerador.js > malha.cypher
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
const rand = mulberry32(RA + 104729);
const ri = (n) => Math.floor(rand() * n);
const lit = (o) => JSON.stringify(o).replace(/"(\w+)":/g, "$1:");
const NT = 30, NV = 90;
const PATIOS = ["P1", "P2", "P3", "P4", "P5"];
const CARGAS = ["Soja", "Milho", "Fertilizante", "Combustivel"];
const BLOQ = (RA + 7) % NT;
const transportadoras = Array.from({ length: NT }, (_, i) => ({
  cnpj: "T" + i,
  nome: "Transportadora " + i,
  bloqueada: i === BLOQ
}));
const controles = [];
const vistos = new Set();
while (controles.length < 48) {
  const a = ri(NT), b = ri(NT);
  const k = a + "-" + b;
  if (a !== b && !vistos.has(k)) {
    vistos.add(k);
    controles.push({ de: "T" + a, para: "T" + b, pct: 5 + ri(90) });
  }
}
const vagoes = Array.from({ length: NV }, (_, i) => ({
  codigo: "V" + i,
  carga: CARGAS[ri(4)],
  operadora: "T" + ri(NT)
}));
vagoes[0].operadora = "T" + BLOQ;
vagoes[1].operadora = "T" + BLOQ;
vagoes[2].operadora = "T" + BLOQ;
vagoes[3].operadora = "T" + BLOQ;
const circulacoes = [];
vagoes.forEach(v => {
  for (let p = 0; p < 2; p++) {
    circulacoes.push({
      codigo: v.codigo,
      patio: PATIOS[ri(5)],
      data: "2026-11-" + String(1 + ri(30)).padStart(2, "0")
    });
  }
});
const composicoes = [];
for (let s = 0; s < 15; s++) {
  for (let n = 1; n < 4; n++) {
    composicoes.push({ atras: "V" + (4 * s + n), frente: "V" + (4 * s + n - 1) });
  }
}
print("// VAGAO_LOCOMOTIVA da sua prova: V" + (4 * ((RA + 3) % 15)) + " | TRANSPORTADORA_BLOQUEADA: T" 
+ BLOQ);
print("UNWIND " + lit(PATIOS.map(p => ({ nome: p }))) + " AS p CREATE (:Patio {nome: p.nome});");
print("UNWIND " + lit(transportadoras) + " AS t CREATE (:Transportadora {cnpj: t.cnpj, nome: t.nome, bloqueada: t.bloqueada});");
print("UNWIND " + lit(controles) + " AS c MATCH (a:Transportadora {cnpj: c.de}), (b:Transportadora {cnpj: c.para}) CREATE (a)-[:CONTROLADA_POR {pct: c.pct}]->(b);");
print("UNWIND " + lit(vagoes) + " AS v MATCH (t:Transportadora {cnpj: v.operadora}) CREATE (:Vagao {codigo: v.codigo, carga: v.carga})-[:OPERADO_POR]->(t);");
print("UNWIND " + lit(circulacoes) + " AS c MATCH (v:Vagao {codigo: c.codigo}), (p:Patio {nome: c.patio}) CREATE (v)-[:CIRCULOU_EM {data: c.data}]->(p);");
print("UNWIND " + lit(composicoes) + " AS e MATCH (a:Vagao {codigo: e.atras}), (b:Vagao {codigo: e.frente}) CREATE (a)-[:ACOPLADO_ATRAS_DE]->(b);");