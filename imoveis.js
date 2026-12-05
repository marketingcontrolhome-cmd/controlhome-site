/*
  IMÓVEIS DA CONTROL HOME
  -----------------------
  Este é o único ficheiro a editar para adicionar, alterar ou retirar imóveis.
  Cada imóvel é um bloco { ... } separado por vírgula.

  Campos:
    ref         Referência única (aparece no link da ficha: imovel.html#CH-SG-M)
    negocio     "venda" ou "arrendamento"
    estado      "vendido" ou "arrendado" quando já não está disponível (deixar sem o campo se está disponível)
    tipo        "Apartamento", "Moradia", "Terreno" ou "Comercial"
    tipologia   Ex.: "T3" (T0 aparece como estúdio)
    fracao      Letra da fração (opcional), aparece no título
    piso        Piso (opcional)
    quartos, wc, area (m²)
    area_tipo   "bruta" se a área for bruta; sem o campo, aparece como área útil
    garagem     Lugares de garagem (0 se não tiver; sem o campo, não aparece)
    cidade      Usado no filtro de localização
    zona        Freguesia, bairro ou rua
    preco       Só o número, sem pontos. Arrendamento = valor mensal
    destaque    true para aparecer na página inicial
    fotos       Lista de imagens dentro da pasta img/ (a primeira é a capa)
    ilustrativas  true se as fotos forem renders/imagens ilustrativas
    planta      Imagem da planta na pasta img/ (opcional)
    documento   PDF na pasta docs/ para descarregar (opcional)
    parceria    Texto da parceria, ex.: "Pedro Teixeira · RE/MAX Go" (opcional)
    descricao   Texto da ficha (pode ter vários parágrafos separados por \n\n)
    caracteristicas  Lista de pontos fortes
    descricao_en, caracteristicas_en   As mesmas, em inglês (versão /en/ do site)
    certificado Certificado energético (A+, A, B, ...) — sem o campo, não aparece
    ano         Ano de construção — sem o campo, não aparece
*/
window.IMOVEIS = [
  {
    ref: "CH-SG-M",
    negocio: "venda",
    tipo: "Apartamento",
    tipologia: "T0",
    fracao: "M", piso: 3,
    quartos: 0, wc: 1, area: 42, area_tipo: "bruta",
    cidade: "Braga", zona: "Rua de São Gonçalo",
    preco: 270000,
    destaque: true,
    fotos: ["sg-sala.jpg", "sg-cozinha.jpg", "sg-quarto.jpg", "sg-estar.jpg", "sg-wc.jpg", "sg-cozinha-2.jpg", "sg-wc-2.jpg", "sg-wc-3.jpg"],
    ilustrativas: true,
    planta: "sg-planta-m.png",
    parceria: "Pedro Teixeira · RE/MAX Go",
    descricao: "Estúdio T0 com 42 m² no 3.º piso do S. Gonçalo Apartments, na Rua de São Gonçalo, em Braga.\n\nOs apartamentos do S. Gonçalo têm cozinha equipada com placa de indução, exaustor e máquina de lavar loiça Teka, ar condicionado, roupeiros, soalho flutuante e casa de banho com chuveiro de teto. A entrada tem porta de segurança e videoporteiro, e as zonas comuns do edifício foram reabilitadas, com elevador e iluminação LED.",
    caracteristicas: ["Cozinha equipada Teka", "Ar condicionado", "Porta de segurança", "Videoporteiro", "Roupeiros", "Soalho flutuante", "Iluminação LED", "Elevador"],
    descricao_en: "42 m² studio on the 3rd floor of S. Gonçalo Apartments, on Rua de São Gonçalo, Braga.\n\nThe S. Gonçalo apartments come with a kitchen fitted with a Teka induction hob, extractor hood and dishwasher, air conditioning, built-in wardrobes, floating wood-effect flooring and a bathroom with a ceiling rain shower. The entrance has a security door and video intercom, and the building's common areas have been refurbished, with a lift and LED lighting.",
    caracteristicas_en: ["Fitted Teka kitchen", "Air conditioning", "Security door", "Video intercom", "Built-in wardrobes", "Floating floor", "LED lighting", "Lift"]
  },
  {
    ref: "CH-SG-R",
    negocio: "venda",
    tipo: "Apartamento",
    tipologia: "T0",
    fracao: "R", piso: 4,
    quartos: 0, wc: 1, area: 38, area_tipo: "bruta",
    cidade: "Braga", zona: "Rua de São Gonçalo",
    preco: 256000,
    destaque: true,
    fotos: ["sg-cozinha.jpg", "sg-sala.jpg", "sg-quarto.jpg", "sg-estar.jpg", "sg-wc.jpg", "sg-cozinha-2.jpg", "sg-wc-2.jpg", "sg-wc-3.jpg"],
    ilustrativas: true,
    parceria: "Pedro Teixeira · RE/MAX Go",
    descricao: "Estúdio T0 com 38 m² no 4.º piso do S. Gonçalo Apartments, na Rua de São Gonçalo, em Braga. Ainda não temos a planta desta fração; peça-a no formulário ao lado.\n\nOs apartamentos do S. Gonçalo têm cozinha equipada com placa de indução, exaustor e máquina de lavar loiça Teka, ar condicionado, roupeiros, soalho flutuante e casa de banho com chuveiro de teto. A entrada tem porta de segurança e videoporteiro, e as zonas comuns do edifício foram reabilitadas, com elevador e iluminação LED.",
    caracteristicas: ["Cozinha equipada Teka", "Ar condicionado", "Porta de segurança", "Videoporteiro", "Roupeiros", "Soalho flutuante", "Iluminação LED", "Elevador"],
    descricao_en: "38 m² studio on the 4th floor of S. Gonçalo Apartments, on Rua de São Gonçalo, Braga. The floor plan for this unit is not yet available; request it using the form.\n\nThe S. Gonçalo apartments come with a kitchen fitted with a Teka induction hob, extractor hood and dishwasher, air conditioning, built-in wardrobes, floating wood-effect flooring and a bathroom with a ceiling rain shower. The entrance has a security door and video intercom, and the building's common areas have been refurbished, with a lift and LED lighting.",
    caracteristicas_en: ["Fitted Teka kitchen", "Air conditioning", "Security door", "Video intercom", "Built-in wardrobes", "Floating floor", "LED lighting", "Lift"]
  },
  {
    ref: "CH-SG-J",
    negocio: "venda",
    estado: "vendido",
    tipo: "Apartamento",
    tipologia: "T0",
    fracao: "J", piso: 2,
    quartos: 0, wc: 1, area: 35, area_tipo: "bruta",
    cidade: "Braga", zona: "Rua de São Gonçalo",
    preco: 213500,
    destaque: false,
    fotos: ["sg-quarto.jpg", "sg-sala.jpg", "sg-cozinha.jpg", "sg-wc.jpg"],
    ilustrativas: true,
    planta: "sg-planta-j.png",
    parceria: "Pedro Teixeira · RE/MAX Go",
    descricao: "Estúdio T0 com 35 m² no 2.º piso do S. Gonçalo Apartments, na Rua de São Gonçalo, em Braga. Esta fração já foi vendida; temos outras disponíveis no mesmo edifício.\n\nOs apartamentos do S. Gonçalo têm cozinha equipada com placa de indução, exaustor e máquina de lavar loiça Teka, ar condicionado, roupeiros, soalho flutuante e casa de banho com chuveiro de teto. A entrada tem porta de segurança e videoporteiro, e as zonas comuns do edifício foram reabilitadas, com elevador e iluminação LED.",
    caracteristicas: ["Cozinha equipada Teka", "Ar condicionado", "Porta de segurança", "Videoporteiro", "Roupeiros", "Soalho flutuante", "Iluminação LED", "Elevador"],
    descricao_en: "35 m² studio on the 2nd floor of S. Gonçalo Apartments, on Rua de São Gonçalo, Braga. This unit has been sold; other units in the same building are still available.\n\nThe S. Gonçalo apartments come with a kitchen fitted with a Teka induction hob, extractor hood and dishwasher, air conditioning, built-in wardrobes, floating wood-effect flooring and a bathroom with a ceiling rain shower. The entrance has a security door and video intercom, and the building's common areas have been refurbished, with a lift and LED lighting.",
    caracteristicas_en: ["Fitted Teka kitchen", "Air conditioning", "Security door", "Video intercom", "Built-in wardrobes", "Floating floor", "LED lighting", "Lift"]
  },
  {
    ref: "CH-SG-D",
    negocio: "venda",
    estado: "vendido",
    tipo: "Apartamento",
    tipologia: "T0",
    fracao: "D", piso: 1,
    quartos: 0, wc: 1, area: 28, area_tipo: "bruta",
    cidade: "Braga", zona: "Rua de São Gonçalo",
    preco: 215000,
    destaque: false,
    fotos: ["sg-estar.jpg", "sg-cozinha-2.jpg", "sg-quarto.jpg", "sg-wc-2.jpg"],
    ilustrativas: true,
    planta: "sg-planta-d.png",
    parceria: "Pedro Teixeira · RE/MAX Go",
    descricao: "Estúdio T0 com 28 m² no 1.º piso do S. Gonçalo Apartments, na Rua de São Gonçalo, em Braga. Esta fração já foi vendida; temos outras disponíveis no mesmo edifício.\n\nOs apartamentos do S. Gonçalo têm cozinha equipada com placa de indução, exaustor e máquina de lavar loiça Teka, ar condicionado, roupeiros, soalho flutuante e casa de banho com chuveiro de teto. A entrada tem porta de segurança e videoporteiro, e as zonas comuns do edifício foram reabilitadas, com elevador e iluminação LED.",
    caracteristicas: ["Cozinha equipada Teka", "Ar condicionado", "Porta de segurança", "Videoporteiro", "Roupeiros", "Soalho flutuante", "Iluminação LED", "Elevador"],
    descricao_en: "28 m² studio on the 1st floor of S. Gonçalo Apartments, on Rua de São Gonçalo, Braga. This unit has been sold; other units in the same building are still available.\n\nThe S. Gonçalo apartments come with a kitchen fitted with a Teka induction hob, extractor hood and dishwasher, air conditioning, built-in wardrobes, floating wood-effect flooring and a bathroom with a ceiling rain shower. The entrance has a security door and video intercom, and the building's common areas have been refurbished, with a lift and LED lighting.",
    caracteristicas_en: ["Fitted Teka kitchen", "Air conditioning", "Security door", "Video intercom", "Built-in wardrobes", "Floating floor", "LED lighting", "Lift"]
  },
  {
    ref: "CH-SG-E",
    negocio: "venda",
    estado: "vendido",
    tipo: "Apartamento",
    tipologia: "T0",
    fracao: "E", piso: 1,
    quartos: 0, wc: 1, area: 32, area_tipo: "bruta",
    cidade: "Braga", zona: "Rua de São Gonçalo",
    preco: 245000,
    destaque: false,
    fotos: ["sg-cozinha-2.jpg", "sg-sala.jpg", "sg-quarto.jpg", "sg-wc.jpg"],
    ilustrativas: true,
    planta: "sg-planta-e.png",
    parceria: "Pedro Teixeira · RE/MAX Go",
    descricao: "Estúdio T0 com 32 m² no 1.º piso do S. Gonçalo Apartments, na Rua de São Gonçalo, em Braga. Esta fração já foi vendida; temos outras disponíveis no mesmo edifício.\n\nOs apartamentos do S. Gonçalo têm cozinha equipada com placa de indução, exaustor e máquina de lavar loiça Teka, ar condicionado, roupeiros, soalho flutuante e casa de banho com chuveiro de teto. A entrada tem porta de segurança e videoporteiro, e as zonas comuns do edifício foram reabilitadas, com elevador e iluminação LED.",
    caracteristicas: ["Cozinha equipada Teka", "Ar condicionado", "Porta de segurança", "Videoporteiro", "Roupeiros", "Soalho flutuante", "Iluminação LED", "Elevador"],
    descricao_en: "32 m² studio on the 1st floor of S. Gonçalo Apartments, on Rua de São Gonçalo, Braga. This unit has been sold; other units in the same building are still available.\n\nThe S. Gonçalo apartments come with a kitchen fitted with a Teka induction hob, extractor hood and dishwasher, air conditioning, built-in wardrobes, floating wood-effect flooring and a bathroom with a ceiling rain shower. The entrance has a security door and video intercom, and the building's common areas have been refurbished, with a lift and LED lighting.",
    caracteristicas_en: ["Fitted Teka kitchen", "Air conditioning", "Security door", "Video intercom", "Built-in wardrobes", "Floating floor", "LED lighting", "Lift"]
  },
  {
    ref: "CH-SG-G",
    negocio: "venda",
    estado: "vendido",
    tipo: "Apartamento",
    tipologia: "T0",
    fracao: "G", piso: 2,
    quartos: 0, wc: 1, area: 25, area_tipo: "bruta",
    cidade: "Braga", zona: "Rua de São Gonçalo",
    preco: 213500,
    destaque: false,
    fotos: ["sg-wc.jpg", "sg-sala.jpg", "sg-cozinha.jpg", "sg-quarto.jpg"],
    ilustrativas: true,
    planta: "sg-planta-g.png",
    parceria: "Pedro Teixeira · RE/MAX Go",
    descricao: "Estúdio T0 com 25 m² no 2.º piso do S. Gonçalo Apartments, na Rua de São Gonçalo, em Braga. Esta fração já foi vendida; temos outras disponíveis no mesmo edifício.\n\nOs apartamentos do S. Gonçalo têm cozinha equipada com placa de indução, exaustor e máquina de lavar loiça Teka, ar condicionado, roupeiros, soalho flutuante e casa de banho com chuveiro de teto. A entrada tem porta de segurança e videoporteiro, e as zonas comuns do edifício foram reabilitadas, com elevador e iluminação LED.",
    caracteristicas: ["Cozinha equipada Teka", "Ar condicionado", "Porta de segurança", "Videoporteiro", "Roupeiros", "Soalho flutuante", "Iluminação LED", "Elevador"],
    descricao_en: "25 m² studio on the 2nd floor of S. Gonçalo Apartments, on Rua de São Gonçalo, Braga. This unit has been sold; other units in the same building are still available.\n\nThe S. Gonçalo apartments come with a kitchen fitted with a Teka induction hob, extractor hood and dishwasher, air conditioning, built-in wardrobes, floating wood-effect flooring and a bathroom with a ceiling rain shower. The entrance has a security door and video intercom, and the building's common areas have been refurbished, with a lift and LED lighting.",
    caracteristicas_en: ["Fitted Teka kitchen", "Air conditioning", "Security door", "Video intercom", "Built-in wardrobes", "Floating floor", "LED lighting", "Lift"]
  }
];

/* Dados de contacto usados no botão de WhatsApp (só números, com indicativo 351). */
window.CONTROLHOME = {
  whatsapp: "351910352959"
};
