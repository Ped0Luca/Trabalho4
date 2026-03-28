import e from "express";
import session from "express-session";
import cookieParser from "cookie-parser";

const app = e();
const host = "0.0.0.0";
const porta = 3000;

app.use(e.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(session({
  secret: "atividade4-secret",
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 30 * 60 * 1000 }
}));

let listaProdutos = [];

function pagina(titulo, conteudo) {
  return `
<!DOCTYPE html>
<html lang="pt-br">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${titulo}</title>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet">
  <style>
    body { background: #f5f5f5; }
    .menu { background: #212529; padding: 10px; }
    .menu a { color: white; margin-right: 15px; text-decoration: none; font-weight: 500; }
    .menu a:hover { text-decoration: underline; }
  </style>
</head>
<body>
  <div class="menu">
    <a href="/">Home</a>
    <a href="/login">Login</a>
    <a href="/cadProduto">Cadastro de Produto</a>
    <a href="/logout">Logout</a>
  </div>
  <div class="container mt-4">
    ${conteudo}
  </div>
</body>
</html>
`;
}

app.get("/cadProduto", (req, res) => {

  let tabela = "";

  for(let i = 0; i < listaProdutos.length; i++){
    tabela += `
      <tr>
        <td>${listaProdutos[i].codBarras}</td>
        <td>${listaProdutos[i].descricao}</td>
        <td>R$ ${parseFloat(listaProdutos[i].precoCusto).toFixed(2)}</td>
        <td>R$ ${parseFloat(listaProdutos[i].precoVenda).toFixed(2)}</td>
        <td>${listaProdutos[i].validade}</td>
        <td>${listaProdutos[i].estoque}</td>
        <td>${listaProdutos[i].fabricante}</td>
      </tr>
    `;
  }

  res.send(pagina("Cadastro de Produto", `
    <h1>Cadastro de Produto</h1>

    <form method="POST" action="/cadProduto">

      <div class="mb-3">
        <label class="form-label">Código de Barras</label>
        <input name="codBarras" class="form-control">
      </div>

      <div class="mb-3">
        <label class="form-label">Descrição do Produto</label>
        <input name="descricao" class="form-control">
      </div>

      <div class="mb-3">
        <label class="form-label">Preço de Custo (R$)</label>
        <input type="number" step="0.01" min="0" name="precoCusto" class="form-control">
      </div>

      <div class="mb-3">
        <label class="form-label">Preço de Venda (R$)</label>
        <input type="number" step="0.01" min="0" name="precoVenda" class="form-control">
      </div>

      <div class="mb-3">
        <label class="form-label">Data de Validade</label>
        <input type="date" name="validade" class="form-control">
      </div>

      <div class="mb-3">
        <label class="form-label">Qtd em Estoque</label>
        <input type="number" min="0" name="estoque" class="form-control">
      </div>

      <div class="mb-3">
        <label class="form-label">Nome do Fabricante</label>
        <input name="fabricante" class="form-control">
      </div>

      <button type="submit" class="btn btn-success">Cadastrar Produto</button>

    </form>

    <hr>
    <h2 class="mt-3">Produtos Cadastrados</h2>

    <table class="table table-striped table-bordered">
      <thead class="table-dark">
        <tr>
          <th>Cód. Barras</th>
          <th>Descrição</th>
          <th>Preço Custo</th>
          <th>Preço Venda</th>
          <th>Validade</th>
          <th>Estoque</th>
          <th>Fabricante</th>
        </tr>
      </thead>
      <tbody>
        ${tabela}
      </tbody>
    </table>

  `));
});
app.get("/", (req, res) => {
  const logado = req.session.usuario
    ? "<p>Você está logado como <strong>" + req.session.usuario + "</strong>.</p><a href='/cadProduto' class='btn btn-success'>Ir para Cadastro de Produtos</a> <a href='/logout' class='btn btn-secondary'>Logout</a>"
    : "<p>Você não está logado.</p><a href='/login' class='btn btn-primary'>Fazer Login</a>";

  res.send(pagina("Home", "<h1>Sistema de Cadastro de Produtos</h1><p>Bem-vindo ao sistema!</p>" + logado));
});

app.get("/login", (req, res) => {
  if (req.session.usuario) return res.redirect("/cadProduto");

  res.send(pagina("Login", `
    <h1>Login</h1>
    <form method="POST" action="/login">
      <div class="mb-3">
        <label class="form-label">Usuário</label>
        <input name="usuario" class="form-control">
      </div>
      <div class="mb-3">
        <label class="form-label">Senha</label>
        <input type="password" name="senha" class="form-control">
      </div>
      <button type="submit" class="btn btn-primary">Entrar</button>
    </form>
  `));
});

app.post("/login", (req, res) => {
  const usuario = req.body.usuario;
  const senha = req.body.senha;

  if (usuario == "admin" && senha == "123") {
    req.session.usuario = usuario;

    const agora = new Date().toLocaleString("pt-BR");
    res.cookie("ultimoAcesso", agora, { maxAge: 7 * 24 * 60 * 60 * 1000 });
    res.cookie("ultimoUsuario", usuario, { maxAge: 7 * 24 * 60 * 60 * 1000 });

    res.redirect("/cadProduto");
  } else {
    let erro = "";

    if (!usuario) {
      erro += '<div class="alert alert-danger">Digite o usuário</div>';
    }

    if (!senha) {
      erro += '<div class="alert alert-danger">Digite a senha</div>';
    }

    if (usuario && senha) {
      erro += '<div class="alert alert-danger">Usuário ou senha incorretos</div>';
    }

    res.send(pagina("Login", `
      <h1>Login</h1>
      ${erro}
      <form method="POST" action="/login">
        <div class="mb-3">
          <label class="form-label">Usuário</label>
          <input name="usuario" class="form-control">
        </div>
        <div class="mb-3">
          <label class="form-label">Senha</label>
          <input type="password" name="senha" class="form-control">
        </div>
        <button type="submit" class="btn btn-primary">Entrar</button>
      </form>
    `));
  }
});

app.get("/logout", (req, res) => {
  req.session.destroy();

  res.send(pagina("Logout", `
    <div class="alert alert-warning">Você foi deslogado com sucesso!</div>
    <a href="/login" class="btn btn-primary">Voltar para o Login</a>
  `));
});

app.get("/cadProduto", (req, res) => {
  if (!req.session.usuario) {
    return res.send(pagina("Acesso Negado", `
      <div class="alert alert-danger">
        <strong>Acesso negado!</strong> Você precisa realizar o login para acessar o cadastro de produtos.
      </div>
      <a href="/login" class="btn btn-primary">Fazer Login</a>
    `));
  }

  const ultimoAcesso = req.cookies.ultimoAcesso;
  const ultimoUsuario = req.cookies.ultimoUsuario;

  const infoCookie = ultimoAcesso
    ? "<div class='alert alert-info'>🍪 <strong>Último acesso:</strong> " + ultimoAcesso + " &nbsp;|&nbsp; <strong>Usuário:</strong> " + ultimoUsuario + "</div>"
    : "<div class='alert alert-info'>🍪 Nenhum acesso anterior registrado nos cookies.</div>";

  res.send(pagina("Cadastro de Produto", `
    <h1>Cadastro de Produto</h1>
    <p>Logado como: <strong>${req.session.usuario}</strong></p>
    ${infoCookie}
    <form method="POST" action="/cadProduto">
      <div class="mb-3">
        <label class="form-label">Código de Barras</label>
        <input name="codBarras" class="form-control">
      </div>
      <div class="mb-3">
        <label class="form-label">Descrição do Produto</label>
        <input name="descricao" class="form-control">
      </div>
      <div class="row">
        <div class="col mb-3">
          <label class="form-label">Preço de Custo (R$)</label>
          <input type="number" step="0.01" min="0" name="precoCusto" class="form-control">
        </div>
        <div class="col mb-3">
          <label class="form-label">Preço de Venda (R$)</label>
          <input type="number" step="0.01" min="0" name="precoVenda" class="form-control">
        </div>
      </div>
      <div class="row">
        <div class="col mb-3">
          <label class="form-label">Data de Validade</label>
          <input type="date" name="validade" class="form-control">
        </div>
        <div class="col mb-3">
          <label class="form-label">Qtd em Estoque</label>
          <input type="number" min="0" name="estoque" class="form-control">
        </div>
      </div>
      <div class="mb-3">
        <label class="form-label">Nome do Fabricante</label>
        <input name="fabricante" class="form-control">
      </div>
      <button type="submit" class="btn btn-success">Cadastrar Produto</button>
    </form>
    <hr>
    <h2 class="mt-3">Produtos Cadastrados</h2>
    ${gerarTabelaProdutos()}
  `));
});

app.post("/cadProduto", (req, res) => {
  if (!req.session.usuario) {
    return res.send(pagina("Acesso Negado", `
      <div class="alert alert-danger">
        <strong>Acesso negado!</strong> Você precisa realizar o login para cadastrar produtos.
      </div>
      <a href="/login" class="btn btn-primary">Fazer Login</a>
    `));
  }

  const codBarras = req.body.codBarras;
  const descricao = req.body.descricao;
  const precoCusto = req.body.precoCusto;
  const precoVenda = req.body.precoVenda;
  const validade = req.body.validade;
  const estoque = req.body.estoque;
  const fabricante = req.body.fabricante;

  const ultimoAcesso = req.cookies.ultimoAcesso;
  const ultimoUsuario = req.cookies.ultimoUsuario;

  const infoCookie = ultimoAcesso
    ? "<div class='alert alert-info'>🍪 <strong>Último acesso:</strong> " + ultimoAcesso + " &nbsp;|&nbsp; <strong>Usuário:</strong> " + ultimoUsuario + "</div>"
    : "<div class='alert alert-info'>🍪 Nenhum acesso anterior registrado nos cookies.</div>";

  if (!codBarras || !descricao || !precoCusto || !precoVenda || !validade || !estoque || !fabricante) {

    let cad = `
      <h1>Cadastro de Produto</h1>
      <p>Logado como: <strong>${req.session.usuario}</strong></p>
      ${infoCookie}
      <form method="POST" action="/cadProduto">

        <div class="mb-3">
          <label class="form-label">Código de Barras</label>
          <input name="codBarras" class="form-control" value="${codBarras || ""}">
    `;

    if (!codBarras) {
      cad += '<div class="alert alert-danger">Digite o código de barras</div>';
    }

    cad += `
        </div>
        <div class="mb-3">
          <label class="form-label">Descrição do Produto</label>
          <input name="descricao" class="form-control" value="${descricao || ""}">
    `;

    if (!descricao) {
      cad += '<div class="alert alert-danger">Digite a descrição do produto</div>';
    }

    cad += `
        </div>
        <div class="row">
          <div class="col mb-3">
            <label class="form-label">Preço de Custo (R$)</label>
            <input type="number" step="0.01" min="0" name="precoCusto" class="form-control" value="${precoCusto || ""}">
    `;

    if (!precoCusto) {
      cad += '<div class="alert alert-danger">Digite o preço de custo</div>';
    }

    cad += `
          </div>
          <div class="col mb-3">
            <label class="form-label">Preço de Venda (R$)</label>
            <input type="number" step="0.01" min="0" name="precoVenda" class="form-control" value="${precoVenda || ""}">
    `;

    if (!precoVenda) {
      cad += '<div class="alert alert-danger">Digite o preço de venda</div>';
    }

    cad += `
          </div>
        </div>
        <div class="row">
          <div class="col mb-3">
            <label class="form-label">Data de Validade</label>
            <input type="date" name="validade" class="form-control" value="${validade || ""}">
    `;

    if (!validade) {
      cad += '<div class="alert alert-danger">Digite a data de validade</div>';
    }

    cad += `
          </div>
          <div class="col mb-3">
            <label class="form-label">Qtd em Estoque</label>
            <input type="number" min="0" name="estoque" class="form-control" value="${estoque || ""}">
    `;

    if (!estoque) {
      cad += '<div class="alert alert-danger">Digite a quantidade em estoque</div>';
    }

    cad += `
          </div>
        </div>
        <div class="mb-3">
          <label class="form-label">Nome do Fabricante</label>
          <input name="fabricante" class="form-control" value="${fabricante || ""}">
    `;

    if (!fabricante) {
      cad += '<div class="alert alert-danger">Digite o nome do fabricante</div>';
    }

    cad += `
        </div>
        <button type="submit" class="btn btn-success">Cadastrar Produto</button>
      </form>
      <hr>
      <h2 class="mt-3">Produtos Cadastrados</h2>
      ${gerarTabelaProdutos()}
    `;

    res.send(pagina("Cadastro de Produto", cad));

  } else {

    listaProdutos.push({ codBarras, descricao, precoCusto, precoVenda, validade, estoque, fabricante });

    res.redirect("/cadProduto");
  }
});

app.listen(porta, host, () => {
  console.log(`Servidor rodando em http://${host}:${porta}`);
});