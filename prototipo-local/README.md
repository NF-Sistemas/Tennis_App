# Protótipo funcional · MatchPoint

Protótipo para a apresentação da Etapa 1. Roda um servidor local com login de professor e aluno, e as ações de um aparecem na tela do outro em até 3 segundos.

Não substitui o app da Etapa 2 (Flutter + Supabase). Os dados ficam só na memória: ao fechar o servidor, tudo volta ao estado inicial.

## Como rodar

Precisa do **Node.js 18 ou mais novo**. Não tem `npm install`.

- **Windows:** dois cliques em `Iniciar.bat` (abre o navegador sozinho).
- **Terminal:** `node server.js` e abra http://localhost:3000

## Usuários de teste

| Perfil | E-mail | Senha |
|---|---|---|
| Professor (Carlos) | professor@matchpoint.app | prof123 |
| Aluno (João) | aluno@matchpoint.app | aluno123 |

A tela de login também tem botões para entrar direto com cada um.

**Para apresentar com os dois ao mesmo tempo**, ligue o "Modo apresentação" no painel lateral (ou abra com `?duo=1`): os dois celulares aparecem lado a lado, cada um com o próprio login.

**Tema escuro:** botão no painel lateral ou no Perfil. Usa o azul do brandbook.

## Organização das telas

Os menus seguem os casos de uso do MVP (documento de requisitos). Professor e aluno têm menus diferentes, cada um com as próprias funções (RNF06).

- **Professor:**
  - Início: lista de presença da próxima aula e pendências.
  - Alunos: avaliação, nível e convite.
  - Aulas.
  - Partidas: disputas e placar direto.
  - Mais.
- **Aluno:**
  - Início: próxima aula, placares para confirmar e posição na turma.
  - Agenda.
  - Desempenho.
  - Ranking da turma: com desafio e perfil do colega.
  - Mais: registrar resultado e entrar em turma.

**Prévia pós-MVP:** torneios e ranking por classe (RFF04 a RFF06) ficam em **Mais**, com um aviso de prévia. Servem para validar com o cliente a ideia das referências que ele mandou, sem tirar o MVP da frente. O professor define a classe de cada aluno na avaliação, junto com o nível (RN03).

## Versão para o navegador (GitHub Pages)

`node gerar-site.js` cria a pasta `site/`, com as mesmas telas e regras, sem servidor e sem senhas. Os dados são fictícios e ficam só naquele navegador. A pasta `site/` é o conteúdo da branch `gh-pages`.

## Roteiro sugerido para a apresentação

1. **Aluno:** confirma presença na próxima aula → **Professor:** a lista de presença atualiza sozinha.
2. **Aluno:** confirma o placar que o Pedro registrou → o Ranking atualiza (vitória +10).
3. **Professor → Partidas:** valida o placar em disputa entre João e Maria → o ranking do aluno muda.
4. **Professor → Alunos → João:** dá notas de 1 a 5 nos fundamentos → **Aluno → Desempenho** mostra a avaliação.
5. **Professor → Aulas:** cria uma aula → aparece na **Agenda** do aluno.
6. **Aluno → Início → Entrar em outra turma:** `XYZ789` (expirado, dá erro) e `INI456` (entra na Iniciante B).
7. **Aluno → Ranking:** desafia um colega. Tentar desafiar alguém de outra turma é bloqueado.
8. **Prévia (Mais → Torneios):**
   - O aluno se inscreve no Open de Verão, e o professor aprova.
   - O professor lança a final da Copa Primavera e encerra o torneio.
   - Os pontos entram no ranking por classe.

Para voltar ao começo, use "Reiniciar demonstração" no canto superior direito da página (no computador) ou no Perfil (no celular).

## Regras de negócio implementadas

- **RN01:** pelo código de convite a entrada é direta. O código vale 7 dias e pode ser revogado.
- **RN04:** desafio só entre alunos da mesma turma.
- **RN05:** o adversário tem 24h para confirmar ou contestar. Sem resposta, o placar é confirmado automaticamente. Se houver contestação, o professor decide.
- **RN06:** confirmar ou cancelar presença até 4h antes. Quem não confirmou aparece como "Status incerto".
- **RN07:** limite de 1 a 6 alunos por aula.
- **RN08 e RN09:** vitória +10, derrota 0. Só contam partidas confirmadas.
- **RN10:** o professor pode lançar o placar direto.
- **Prévia de torneios (pós-MVP):**
  - Inscrição só dentro do prazo, na classe e na categoria do torneio, e se houver vaga.
  - O professor aprova cada inscrição e define a classe do aluno (RN03).
  - A chave usa os 8 (ou 4) melhores do ranking entre os aprovados: 1º x 8º, 4º x 5º, 3º x 6º e 2º x 7º.
  - Só dá para encerrar o torneio depois de lançar o placar da final.
  - Ranking por classe: campeão 100, vice 60, semifinal 35, quartas 20, somados por classe e sexo.
- **RNF06:** cada perfil só executa as próprias ações, e o servidor recusa as dos outros.
