import andreaPhoto from "@/assets/andrea.jpg";
import espacoCabelo from "@/assets/espaco-cabelo.jpg";
import espacoUnhas from "@/assets/espaco-unhas.jpg";
import heroMaos from "@/assets/hero-maos.jpg";
import cabeloLoiroAcinzentado from "@/assets/portfolio/cabelo-loiro-acinzentado.webp";
import cabeloLoiroPerolado from "@/assets/portfolio/cabelo-loiro-perolado.webp";
import cabeloMechasAcinzentadas from "@/assets/portfolio/cabelo-mechas-acinzentadas.webp";
import cabeloMorenaIluminada from "@/assets/portfolio/cabelo-morena-iluminada.webp";
import cabeloOmbreVioleta from "@/assets/portfolio/cabelo-ombre-violeta.webp";
import cabeloPlatinadoCurto from "@/assets/portfolio/cabelo-platinado-curto.webp";
import unhasCinza from "@/assets/portfolio/unhas-cinza-chumbo.webp";
import unhasFrancesinha from "@/assets/portfolio/unhas-francesinha-v.webp";
import unhasLilas from "@/assets/portfolio/unhas-lilas.webp";
import unhasMalva from "@/assets/portfolio/unhas-malva-perolado.webp";
import unhasMarsala from "@/assets/portfolio/unhas-marsala.webp";
import unhasRosa from "@/assets/portfolio/unhas-rosa-pink.webp";
import type { World } from "@/lib/booking/types";

/**
 * CONTEÚDO DO SITE — os textos, contatos, serviços e horários ficam em ./catalog.ts
 * (compartilhado com o servidor da agenda). Aqui ficam só as imagens.
 */
export * from "./catalog";

export type PortfolioItem = { src: string; world: World; title: string; alt: string; width: number; height: number };

/**
 * Portfólio (fotos dos trabalhos). A ordem aqui é a ordem na galeria.
 * Para incluir: coloque a foto em src/assets/portfolio/, importe acima e adicione uma linha.
 */
export const PORTFOLIO: PortfolioItem[] = [
  { src: unhasMalva, world: "unhas", title: "Malva perolado", alt: "Mãos com unhas em esmalte malva perolado", width: 960, height: 1280 },
  { src: unhasMarsala, world: "unhas", title: "Marsala", alt: "Mão com unhas em esmalte marsala (vermelho escuro)", width: 960, height: 970 },
  { src: unhasFrancesinha, world: "unhas", title: "Francesinha em V", alt: "Unhas nude com francesinha preta em V", width: 867, height: 1156 },
  { src: unhasRosa, world: "unhas", title: "Rosa pink", alt: "Mãos com unhas em esmalte rosa pink", width: 867, height: 1156 },
  { src: unhasCinza, world: "unhas", title: "Cinza chumbo", alt: "Mãos com unhas em esmalte cinza chumbo", width: 960, height: 1280 },
  { src: unhasLilas, world: "unhas", title: "Lilás", alt: "Mão com unhas em esmalte lilás", width: 780, height: 1040 },
  { src: cabeloMorenaIluminada, world: "cabelo", title: "Morena iluminada", alt: "Cabelo castanho com mechas douradas e ondas", width: 960, height: 960 },
  { src: cabeloOmbreVioleta, world: "cabelo", title: "Ombré violeta", alt: "Cabelo longo escuro com pontas em tom violeta", width: 896, height: 1115 },
  { src: cabeloLoiroPerolado, world: "cabelo", title: "Loiro perolado", alt: "Cabelo longo loiro perolado, liso e com movimento", width: 960, height: 1008 },
  { src: cabeloMechasAcinzentadas, world: "cabelo", title: "Mechas acinzentadas", alt: "Corte repicado com mechas loiras acinzentadas", width: 960, height: 977 },
  { src: cabeloPlatinadoCurto, world: "cabelo", title: "Platinado curto", alt: "Corte curto com coloração platinada", width: 960, height: 963 },
  { src: cabeloLoiroAcinzentado, world: "cabelo", title: "Loiro acinzentado", alt: "Cabelo loiro acinzentado, liso e alinhado", width: 886, height: 1120 },
];

/** Fotos de exemplo por categoria (aparecem em Serviços). Vazio = bloco escondido. */
export const CATEGORY_EXAMPLES: Record<string, string[]> = {
  maos: [unhasMalva, unhasMarsala, unhasFrancesinha],
  cortes: [cabeloPlatinadoCurto, cabeloMechasAcinzentadas, cabeloLoiroAcinzentado],
  cor: [cabeloMorenaIluminada, cabeloOmbreVioleta, cabeloLoiroPerolado],
};

/** Foto de fundo do topo (ex.: mãos cruzadas). Fica desfocada atrás do título. "" = ilustração. */
export const HERO_BG_IMAGE = heroMaos;

/** Foto da Andréa para a seção "Sobre". "" = monograma no lugar. */
export const ABOUT_PHOTO = andreaPhoto;

/** Fotos do espaço (seção "O espaço" da página inicial). */
export const SPACE_PHOTOS = [
  { src: espacoUnhas, label: "Unhas", caption: "Cantinho da manicure e espera", alt: "Espaço de unhas do salão, com mesa de manicure, poltronas rosa e painel com mãos e rosa", position: "50% 45%" },
  { src: espacoCabelo, label: "Cabelo", caption: "Lavatório e bancada iluminada", alt: "Espaço de cabelo do salão, com lavatório preto, cadeira e espelho iluminado", position: "55% 50%" },
];
