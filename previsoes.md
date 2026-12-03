# Previsões MongoDB

## A

## A1
### a) 

A consulta não possui nenhum indíce, vai ler o banco de dados inteiro até achar os dados desejados, configura como COLLSCAN

### b)

Ao adicionar o índice, ele vai ordenar primeira por patio, depois por carga, depois registrado_em e por fim por peso, de forma decrescente, configura como IXSCAN

### c)

Invertendo a ordem do parâmetro e consequentement a ordem que as informção são ordenadas, nesse caso com o peso_kg tomando prioridade sobre registrado_em:

{ patio: 1, carga: 1, registrado_em: 1, peso_kg: -1 }
{ patio: 1, carga: 1, peso_kg: -1, registrado_em: 1, }

## A2

Como a $nearSphere precisa obrigatoriamente ter um índice, ele vai retornar um erro pois não será possível fazer a consulta sem ele, após adicionar, deveria conseguir consultar os dados.

## A3

O valor deve estar sendo armazenado em String, por isso nenhum registro está sendo removido.

## A4

Se remover _id: 0, a consulta deixa de ser coberta pelo índice, passando a refletir a leitura dos documentos na coleção.

## B1

Resultado: Top 3 pátios de "Combustivel" desde 2026-04-01, do maior para o menor peso_total, com patio, total_despachos, peso_total, peso_medio e menor_peso (sem _id).

Explain: Usa índice (IXSCAN) e só os registros filtrados entram no $group.

## B2

Código original: Vem errado (soma zerada por causa de "peso_kg" sem $ e cortada antes, além de $limit antes de $sort e $match no fim).

Código corrigido: Vem certo — os 3 pátios com maior peso_soma de "Combustivel" em todo o período, do maior para o menor, com peso_soma e qtd.

Sistema: Mais rápido e leve (usa índice no começo e mexe com menos dados em CPU e RAM).
