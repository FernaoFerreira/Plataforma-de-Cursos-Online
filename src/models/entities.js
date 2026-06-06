export class Usuario {
  constructor(nomeCompleto, email, senha) {
    this.nomeCompleto = nomeCompleto
    this.email = email
    this.senha = senha
    this.dataCadastro = new Date().toISOString()
  }
}

export class Categoria {
  constructor(nome, descricao) {
    this.nome = nome
    this.descricao = descricao
  }
}

export class Curso {
  constructor(titulo, descricao, idInstrutor, idCategoria, nivel) {
    this.titulo = titulo
    this.descricao = descricao
    this.idInstrutor = idInstrutor
    this.idCategoria = idCategoria
    this.nivel = nivel
    this.totalAulas = 0
    this.totalHoras = 0
  }
}

export class Modulo {
  constructor(idCurso, titulo, ordem) {
    this.idCurso = idCurso
    this.titulo = titulo
    this.ordem = ordem
  }
}

export class Aula {
  constructor(idModulo, titulo, tipoConteudo, urlConteudo, duracaoMinutos, ordem) {
    this.idModulo = idModulo
    this.titulo = titulo
    this.tipoConteudo = tipoConteudo
    this.urlConteudo = urlConteudo
    this.duracaoMinutos = duracaoMinutos
    this.ordem = ordem
  }
}

export class Matricula {
  constructor(idUsuario, idCurso) {
    this.idUsuario = idUsuario
    this.idCurso = idCurso
    this.dateEnrollment = new Date().toISOString()
    this.dateCompletion = null
  }
}

export class Plano {
  constructor(nome, descricao, preco, duracaoMeses) {
    this.nome = nome
    this.descricao = descricao
    this.preco = preco
    this.duracaoMeses = duracaoMeses
  }
}

export class Assinatura {
  constructor(idUsuario, idPlano, dateStart, dateEnd) {
    this.idUsuario = idUsuario
    this.idPlano = idPlano
    this.dateStart = dateStart
    this.dateEnd = dateEnd
  }
}

export class Pagamento {
  constructor(subscriptionId, amount, method) {
    this.subscriptionId = subscriptionId
    this.amount = amount
    this.method = method
    this.datePayment = new Date().toISOString()
  }
}

export class Certificado {
  constructor(idUsuario, idCurso, code) {
    this.idUsuario = idUsuario
    this.idCurso = idCurso
    this.code = code
    this.dateIssue = new Date().toISOString()
  }
}
