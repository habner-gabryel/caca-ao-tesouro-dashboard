# Caça ao Tesouro

Aplicação React + Vite para exibir QR Codes públicos e acompanhar acessos em um painel administrativo. Firestore compartilha QR Codes, equipes e acessos entre dispositivos.

## Configuração do Firebase

1. Crie um projeto Firebase e cadastre um app Web.
2. Crie o banco Firestore em modo de produção.
3. Instale e autentique a Firebase CLI (`npm install -g firebase-tools` e `firebase login`). Na raiz do repositório, publique as regras: `firebase deploy --project <PROJECT_ID> --only firestore:rules`.
4. Em **Authentication → Sign-in method**, ative **E-mail/senha**. O app não oferece cadastro; crie contas administrativas manualmente.
5. Em **Authentication → Settings → Authorized domains**, adicione `habner-gabryel.github.io`.
6. Copie `.env.example` para `.env.local` e preencha as cinco variáveis `VITE_FIREBASE_*` com a configuração do app Web.
7. Cadastre equipes em `equipes`, usando o ID do documento como identificador e os campos `nome` (string) e `ativo` (boolean).
8. Crie o primeiro usuário em **Authentication → Users**. Copie o UID e crie `admins/{UID}` no Firestore, por exemplo com `{}` como conteúdo.

Para adicionar outro administrador, crie usuário no Authentication e depois seu documento `admins/{UID}`. Uma conta autenticada sem esse documento não acessa o painel nem os dados administrativos.

### Visibilidade pública

O documento `qrPublic/{id}` contém somente os campos necessários ao QR público, inclusive texto da dica. Qualquer pessoa com o link poderá ler esses dados diretamente; escolher equipe controla a apresentação da tela, não protege a dica. `qrCodes/{id}`, gravações de equipes e acessos permanecem protegidos pelas regras. A leitura de nomes de equipe é pública para preencher a seleção. As regras validam cada gravação pública de acesso, mas não aplicam limite de frequência; monitore uso e cobrança do Firestore.

## Desenvolvimento local

```powershell
cd caca-tesouro
npm ci
npm run dev
```

`.env.local` é ignorado pelo Git. Sem configuração Firebase, o app mostra erro e não abre o painel em modo demo.

## GitHub Pages

O workflow [`deploy.yml`](../.github/workflows/deploy.yml) compila `caca-tesouro/` e publica `caca-tesouro/dist`. Em **Settings → Pages**, selecione **GitHub Actions** como fonte.

Em **Settings → Secrets and variables → Actions → Variables**, crie:

- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`

Esses valores de configuração ficam no bundle do navegador por exigência do Vite. Eles não são senhas; as regras Firestore e o Firebase Authentication protegem os dados. Não coloque credenciais de serviço ou chaves privadas em variáveis `VITE_*`.

O app usa `HashRouter` e a base `/caca-ao-tesouro-dashboard/`. QR Codes impressos apontam para `https://habner-gabryel.github.io/caca-ao-tesouro-dashboard/#/q/{id}`.

### Imagens de memes

Adicione arquivos JPG, JPEG, PNG ou GIF em `src/assets/memes/` e publique as alterações por commit e deploy. O painel mostra imagens disponíveis e oculta arquivos associados a qualquer QR, ativo ou inativo. O site publicado não envia arquivos ao repositório. Todos os memes novos são servidos pelo GitHub Pages.

QRs criados antes desta mudança continuam usando a URL do Firebase Storage já salva. Mantenha o bucket e o acesso público enquanto esses memes legados forem necessários; o novo fluxo não grava nem migra arquivos do Storage.

## Verificação local

```powershell
npm run build
npm run lint
```
