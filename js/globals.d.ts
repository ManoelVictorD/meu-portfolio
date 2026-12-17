/* Contratos dos globais entre os scripts clássicos do portfólio
   (carregados em ordem no index.html, sem bundler). É o que permite
   o typecheck real (tsc checkJs, A107) conferir js/ + script.js:
   quem publica e quem consome window.Portfolio* tem tipo nomeado,
   em vez de any silencioso. */
interface PortfolioDom {
  criarEl: (tag: string, classe?: string | null, texto?: string | null) => HTMLElement;
  criarIcone: (nome: string) => SVGSVGElement;
  limparGrade: (grade: Element) => void;
  urlSegura: (url: unknown) => string | null;
  criarLinkProjeto: (url: unknown, rotulo: string, descricaoAcessivel?: string) => HTMLElement;
  criarListaTech: (tecnologias?: string[] | null) => HTMLElement;
}
interface PortfolioInteracoes {
  movimentoReduzido: boolean;
  prepararRevelacao: () => void;
}
interface PortfolioDestaque {
  titulo?: string;
  tecnologias?: string[];
  [chave: string]: unknown;
}
interface Window {
  PortfolioDom: PortfolioDom;
  PortfolioInteracoes: PortfolioInteracoes;
  PortfolioDestaques?: PortfolioDestaque[];
}
