// Catálogo anual de feriados e datas comemorativas (Salvador/BA), com sugestões de ações em sala.
export type DateKind = 'Feriado' | 'Ponto facultativo' | 'Comemorativa' | 'Cidadania' | 'Meio ambiente' | 'Saúde' | 'Cultura';

export interface CalendarDate {
  date: string;       // AAAA-MM-DD
  name: string;
  kind: DateKind;
  infantil: string;    // sugestão para G1–G5
  fundamental: string; // sugestão para 1º–5º ano
}

type Row = [string, string, DateKind, string, string];

const FIXED: Row[] = [
  ['01-01', 'Confraternização Universal', 'Feriado', 'Sem aula (retomar no retorno com roda de conversa sobre as férias).', 'Sem aula.'],
  ['01-30', 'Dia da Não Violência e da Cultura de Paz', 'Cidadania', 'Combinados de convivência com desenhos.', 'Construção coletiva das regras da turma.'],
  ['02-02', 'Festa de Iemanjá', 'Cultura', 'Pintura de mar e peixes; músicas baianas.', 'Pesquisa sobre festas populares de Salvador e respeito à diversidade religiosa.'],
  ['03-08', 'Dia Internacional da Mulher', 'Cidadania', 'Homenagem às mulheres da família com desenho.', 'Biografias de mulheres que fizeram história.'],
  ['03-14', 'Dia Nacional da Poesia', 'Cultura', 'Rimas e cantigas de roda.', 'Sarau com poemas autorais.'],
  ['03-21', 'Síndrome de Down e Dia das Florestas', 'Cidadania', 'Dia das meias diferentes; plantio de sementes.', 'Conversa sobre inclusão; mural das florestas brasileiras.'],
  ['03-22', 'Dia Mundial da Água', 'Meio ambiente', 'Brincadeiras com água e combinados para economizar.', 'Experiência de filtragem e cartazes de consumo consciente.'],
  ['03-27', 'Dia do Circo', 'Cultura', 'Oficina de palhaços e malabares.', 'Apresentação circense e história do circo.'],
  ['03-29', 'Aniversário de Salvador', 'Cultura', 'Colagem dos pontos turísticos.', 'Linha do tempo da cidade e mapa dos bairros.'],
  ['04-02', 'Conscientização do Autismo', 'Cidadania', 'História sobre ser diferente; roupa azul.', 'Roda de conversa sobre neurodiversidade e empatia.'],
  ['04-07', 'Dia Mundial da Saúde', 'Saúde', 'Lavagem das mãos e frutas favoritas.', 'Projeto alimentação saudável e hábitos de higiene.'],
  ['04-18', 'Dia Nacional do Livro Infantil', 'Cultura', 'Contação de histórias de Monteiro Lobato.', 'Feira de trocas de livros e reconto.'],
  ['04-19', 'Dia dos Povos Indígenas', 'Cultura', 'Brinquedos e músicas de povos indígenas.', 'Pesquisa sobre povos indígenas da Bahia hoje.'],
  ['04-21', 'Tiradentes', 'Feriado', 'Conversa simples sobre liberdade (véspera).', 'Estudo da Inconfidência Mineira (véspera).'],
  ['04-22', 'Dia da Terra', 'Meio ambiente', 'Pintar o planeta; cuidar do jardim.', 'Coleta seletiva e reciclagem.'],
  ['04-23', 'Dia Mundial do Livro', 'Cultura', 'Criar um livrinho ilustrado.', 'Produção de histórias em quadrinhos.'],
  ['04-28', 'Dia da Educação', 'Cidadania', 'Desenho "o que mais gosto na escola".', 'Debate: a escola que queremos.'],
  ['05-01', 'Dia do Trabalhador', 'Feriado', 'Profissões da família (véspera).', 'Entrevista com familiares sobre profissões (véspera).'],
  ['05-13', 'Abolição da Escravatura', 'Cidadania', 'Histórias com protagonistas negros.', 'Reflexão sobre a luta antes e depois de 1888.'],
  ['05-15', 'Dia Internacional da Família', 'Comemorativa', 'Árvore da família com fotos.', 'Relatos sobre os diferentes arranjos familiares.'],
  ['05-18', 'Combate ao Abuso e à Exploração Sexual Infantil', 'Cidadania', 'Meu corpo é meu: toques permitidos e não permitidos.', 'Rede de proteção, segredos ruins e como pedir ajuda.'],
  ['06-05', 'Dia Mundial do Meio Ambiente', 'Meio ambiente', 'Passeio de observação da natureza.', 'Horta escolar e campanha de reciclagem.'],
  ['06-12', 'Combate ao Trabalho Infantil', 'Cidadania', 'Direito de brincar e estudar.', 'Cartazes sobre os direitos da criança (ECA).'],
  ['06-24', 'São João', 'Feriado', 'Festa junina: danças e comidas típicas (antes do recesso).', 'Quadrilha, cordel e matemática da quermesse.'],
  ['06-29', 'São Pedro', 'Cultura', 'Músicas juninas.', 'Tradições juninas do Nordeste.'],
  ['07-02', 'Independência da Bahia', 'Feriado', 'Cores da Bahia; o Caboclo e a Cabocla.', 'Maria Quitéria, Joana Angélica e o 2 de Julho.'],
  ['07-20', 'Dia do Amigo', 'Comemorativa', 'Troca de desenhos entre amigos.', 'Cartas de amizade.'],
  ['07-25', 'Dia do Escritor', 'Cultura', 'Conhecer um autor infantil.', 'Encontro com autor local ou biografia de escritores baianos.'],
  ['07-26', 'Dia dos Avós', 'Comemorativa', 'Lembrança feita à mão para os avós.', 'Roda de histórias com os avós.'],
  ['08-11', 'Dia do Estudante', 'Comemorativa', 'Manhã de brincadeiras.', 'Gincana estudantil.'],
  ['08-22', 'Dia do Folclore', 'Cultura', 'Personagens do folclore com máscaras.', 'Lendas, parlendas e trava-línguas.'],
  ['09-05', 'Dia da Amazônia', 'Meio ambiente', 'Animais da floresta.', 'Pesquisa sobre biomas brasileiros.'],
  ['09-07', 'Independência do Brasil', 'Feriado', 'Cores da bandeira (véspera).', 'Contexto histórico da independência (véspera).'],
  ['09-21', 'Dia da Árvore e Luta da Pessoa com Deficiência', 'Meio ambiente', 'Plantio de muda; brincadeiras inclusivas.', 'Plantio e debate sobre acessibilidade.'],
  ['09-22', 'Início da Primavera', 'Meio ambiente', 'Flores com tinta e colagem.', 'Ciclo das plantas e estações do ano.'],
  ['09-25', 'Dia Nacional do Trânsito', 'Cidadania', 'Semáforo e faixa de pedestre em brincadeira.', 'Maquete e regras de segurança no trânsito.'],
  ['10-01', 'Dia da Pessoa Idosa', 'Cidadania', 'Carinho e respeito aos mais velhos.', 'Visita ou entrevista com pessoas idosas.'],
  ['10-04', 'Dia dos Animais', 'Meio ambiente', 'Cuidados com os bichos de estimação.', 'Guarda responsável e animais em extinção.'],
  ['10-12', 'Dia das Crianças e Nossa Senhora Aparecida', 'Feriado', 'Semana da criança com brincadeiras (antes).', 'Direitos da criança e gincana (antes).'],
  ['10-15', 'Dia do Professor', 'Comemorativa', 'Homenagem com desenhos.', 'Cartas e apresentação para os professores.'],
  ['10-16', 'Dia Mundial da Alimentação', 'Saúde', 'Salada de frutas coletiva.', 'Pirâmide alimentar e desperdício de alimentos.'],
  ['10-29', 'Dia Nacional do Livro', 'Cultura', 'Visita ao cantinho da leitura.', 'Maratona de leitura.'],
  ['10-31', 'Dia do Saci', 'Cultura', 'Histórias do Saci e brincadeira de um pé só.', 'Valorização do folclore brasileiro.'],
  ['11-02', 'Finados', 'Feriado', 'Sem aula.', 'Sem aula.'],
  ['11-05', 'Dia Nacional da Cultura', 'Cultura', 'Músicas e danças regionais.', 'Mostra cultural da turma.'],
  ['11-15', 'Proclamação da República', 'Feriado', 'Escolher o ajudante do dia por votação (véspera).', 'Eleição simulada e cidadania (véspera).'],
  ['11-19', 'Dia da Bandeira', 'Cidadania', 'Montar a bandeira com colagem.', 'Símbolos nacionais e seus significados.'],
  ['11-20', 'Dia da Consciência Negra', 'Feriado', 'Bonecas Abayomi e histórias africanas (antes).', 'Projeto sobre cultura afro-brasileira (antes).'],
  ['11-25', 'Dia da Baiana de Acarajé', 'Cultura', 'Trajes e sabores da Bahia.', 'Patrimônio cultural e ofício das baianas.'],
  ['12-02', 'Dia Nacional do Samba', 'Cultura', 'Instrumentos com material reciclado.', 'Samba de roda do Recôncavo.'],
  ['12-03', 'Dia da Pessoa com Deficiência', 'Cidadania', 'Jogos sensoriais.', 'Braille, Libras e acessibilidade.'],
  ['12-08', 'Nossa Senhora da Conceição da Praia', 'Feriado', 'Sem aula.', 'Sem aula.'],
  ['12-10', 'Declaração dos Direitos Humanos', 'Cidadania', 'Gentileza e respeito em cartazes.', 'Debate sobre direitos e deveres.'],
  ['12-25', 'Natal', 'Feriado', 'Confraternização e solidariedade (antes do recesso).', 'Campanha solidária (antes do recesso).'],
];

function easter(year: number): Date {
  const a = year % 19, b = Math.floor(year / 100), c = year % 100, d = Math.floor(b / 4), e = b % 4;
  const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  return new Date(year, Math.floor((h + l - 7 * m + 114) / 31) - 1, ((h + l - 7 * m + 114) % 31) + 1);
}

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const shift = (d: Date, days: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + days);
const secondSunday = (year: number, month: number) => {
  const first = new Date(year, month, 1);
  return new Date(year, month, 1 + ((7 - first.getDay()) % 7) + 7);
};

export function getYearDates(year: number): CalendarDate[] {
  const p = easter(year);
  const movable: [Date, string, DateKind, string, string][] = [
    [shift(p, -47), 'Carnaval', 'Ponto facultativo', 'Baile de máscaras e marchinhas (antes).', 'História do carnaval de Salvador e blocos afro (antes).'],
    [shift(p, -2), 'Sexta-feira da Paixão', 'Feriado', 'Sem aula.', 'Sem aula.'],
    [p, 'Páscoa', 'Comemorativa', 'Caça aos ovos e partilha (antes).', 'Significados da Páscoa e campanha de partilha (antes).'],
    [shift(p, 60), 'Corpus Christi', 'Ponto facultativo', 'Sem aula.', 'Sem aula.'],
    [secondSunday(year, 4), 'Dia das Mães', 'Comemorativa', 'Lembrança e apresentação para quem cuida (antes).', 'Homenagem e produção de textos (antes).'],
    [secondSunday(year, 7), 'Dia dos Pais', 'Comemorativa', 'Lembrança e brincadeiras com quem cuida (antes).', 'Manhã de jogos com as famílias (antes).'],
  ];
  return [
    ...FIXED.map(([md, name, kind, infantil, fundamental]) => ({ date: `${year}-${md}`, name, kind, infantil, fundamental })),
    ...movable.map(([d, name, kind, infantil, fundamental]) => ({ date: iso(d), name, kind, infantil, fundamental })),
  ].sort((a, b) => a.date.localeCompare(b.date));
}

export const isInfantil = (turma: string) => /^\s*(g\s*\d|grupo|maternal|infantil|jardim)/i.test(turma);
