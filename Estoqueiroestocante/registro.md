# Registro · Controle de estoque da papelaria - AV2 CODING

## Etapa 1 · Diagnóstico (`diagnostico.js`)

Na primeira execução de `node diagnostico.js`, nada apareceu no terminal, pois o bloco `catch` estava vazio e ocultava o erro.

Ao adicionar `console.error(erro)`, foi identificado o seguinte problema:

```text
TypeError: valor.toFixed is not a function
```

O erro acontecia porque a função `exibirNumero` tentava utilizar `toFixed()` em uma string (`"5"`), sendo que esse método funciona apenas com números.

A hipótese foi confirmada com `typeof`:
- `exibirNumero("5")`: tipo `string`, gerou erro.
- `exibirNumero(5)`: tipo `number`, funcionou normalmente.

**Conclusão:** o erro foi causado pela utilização de um texto onde o programa esperava um número. O `catch` vazio impediu que a falha aparecesse no terminal.

## Etapa 2 · Implementação (`estoque.js`)

Foram criadas duas funções com regras para controlar as quantidades:

- `podeAtenderPedido(estoque, pedido)`: verifica se existe quantidade suficiente para atender à solicitação.
- `estoqueAposVenda(estoque, pedido)`: calcula o estoque restante após uma venda.

As entradas precisam ser números inteiros. O estoque deve ser maior ou igual a zero e o pedido precisa ser maior que zero.

Entradas inválidas retornam `"Quantidade inválida"`. Quando o pedido supera o estoque, a função retorna `"Estoque insuficiente"`.

Os primeiros seis testes apresentaram os resultados esperados.

## Etapa 3 · Refatoração

Foi percebido que as duas funções repetiam o mesmo código de validação.

Para evitar essa repetição, foi criada a função `dadosValidos(estoque, pedido)`, responsável por verificar se os valores recebidos são válidos.

Depois da alteração, os mesmos seis testes foram executados novamente. A comparação com a versão anterior mostrou que todas as saídas permaneceram iguais.

**Resultado:** código mais organizado, sem alterar o comportamento das funções.

## Etapa 4 · Regra de estoque mínimo

Foi adicionada uma nova condição à função `estoqueAposVenda`.

Agora, depois de calcular o saldo:
- Se houver menos de 2 unidades, retorna `"Estoque mínimo atingido"`.
- Se houver 2 ou mais unidades, retorna a quantidade restante.
- Se não houver estoque suficiente, continua retornando `"Estoque insuficiente"`.

Um teste foi executado antes da alteração e falhou como esperado. Após implementar a regra, o mesmo teste passou.

Os demais comportamentos continuaram funcionando normalmente.

## Etapa 5 · Testes

Foi criada uma rotina de testes no próprio `estoque.js`, exibindo os valores esperados e obtidos, além do resultado de cada verificação.

O programa executou 11 testes, com o seguinte resultado:

**11 testes aprovados e nenhum erro.**

Também foram verificados os casos obrigatórios:
- Entradas inválidas.
- Pedido maior que o estoque.
- Saldo de uma unidade.
- Saldo de duas unidades.

## Teste adicional · Limite do estoque

A IA sugeriu testar uma situação em que o pedido possui exatamente a mesma quantidade disponível no estoque.

Foram realizados os testes:
- `podeAtenderPedido(4, 4)`: resultado esperado `true`.
- `estoqueAposVenda(4, 4)`: resultado esperado `"Estoque mínimo atingido"`.

Os dois resultados foram confirmados durante a execução.

## Avaliação das sugestões da IA

As duas sugestões recebidas foram verificadas antes de serem aceitas:

1. **Diagnóstico do erro:** confirmado por meio de `typeof` e da execução com string e número.
2. **Teste de fronteira:** confirmado após calcular os resultados esperados e executar as funções.

**Conclusão geral:** o projeto passou pelo diagnóstico de um erro, implementação das funções, refatoração, inclusão de uma nova regra e execução de testes. Todas as verificações finais foram aprovadas, demonstrando que as funcionalidades estão funcionando conforme os requisitos.