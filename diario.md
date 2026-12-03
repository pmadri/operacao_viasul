# Diário de Bordo

## Preparação do Ambiente

1. Tive um pouco de dificuldade para rodar o script do malha_gerador.js:

docker exec -i mongo-lab mongosh -nodb < "C:\Users\pedro\Downloads\operacao_viasul\neo4j\malha_gerador.js" > "C:\Users\pedro\Downloads\operacao_viasul\neo4j\malha.cypher

Estava adicionando malha_gerador.js em vez de malha.cypher.

## A

### A1

1. Esqueci de adicionar "" após substituir os parâmetros da consulta:

db.despachos.find({
  patio: PATIO_ALVO,
  carga: CARGA_ALVO,
  registrado_em: { $gte: DATA_CORTE }
}).sort({ peso_kg: -1 }).limit(15)

Deu erro no parâmetro P5, não tava localizando devido a falta das aspas.

### A2

Acabei invertendo a longitude e latitude, estava [-23.3210, -51.1690], arrumei para [-51.1690, -23.3210].

### A3

A thread de expiração TTL do MongoDB só calcula o vencimento em campos indexados cujo valor seja do tipo BSON Date. Quando o valor é String, o MongoDB não converte texto para data e ignora o documento sem gerar erro, fazendo com que nenhum alerta antigo seja removido.

### A4

Sem comentários para A4 no momento