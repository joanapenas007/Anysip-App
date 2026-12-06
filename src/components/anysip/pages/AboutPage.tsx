import React from 'react';
import { AnysipLogo } from '../AnysipLogo';
import { INGREDIENTS, PALETTE_SWATCHES, RECIPES } from '../../../data/drinks';
import type { ResultViewState, ScreenId } from '../../../types/anysip';

interface AboutPageProps {
  onInspectResultState: (state: Exclude<ResultViewState, 'auto'>) => void;
  onNavigate: (screen: ScreenId) => void;
  onReplayIntro: () => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({
  onInspectResultState,
  onNavigate,
  onReplayIntro,
}) => {
  const creditRows = [
    ...RECIPES.map((r) => ({ title: r.name, kind: 'Bebida', credit: r.media.credit })),
    ...INGREDIENTS.map((i) => ({ title: i.name, kind: 'Ingrediente', credit: i.media.credit })),
  ];

  return (
    <section
      aria-label="Sobre e créditos anysip"
      className="max-w-[1280px] mx-auto px-4 md:px-8 pt-6 pb-24 md:py-10 space-y-10"
    >
      <div className="border-b border-canvas/15 pb-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7">
          <AnysipLogo size="lg" variant="canvas" />
          <h1 className="mt-4 font-display text-[clamp(2.2rem,4.5vw,3.8rem)] font-bold leading-[1.0] tracking-[-0.03em] text-canvas headline-balance">
            Bebidas simples a partir da{' '}
            <em className="font-serif italic font-medium text-[1.12em] tracking-[-0.015em] text-lime">
              tua despensa
            </em>
            .
          </h1>
          <p className="mt-3 text-[15.5px] leading-relaxed text-canvas/80 max-w-[58ch]">
            A aplicação web <strong className="font-semibold text-canvas">anysip</strong> ajuda a
            encontrar smoothies, matcha, cafés e cocktails com os ingredientes que já tens em casa.
            Funciona sem início de sessão, sem recolha de dados pessoais e com todas as medidas em
            unidades métricas (<span className="font-mono text-lime">ml</span> e{' '}
            <span className="font-mono text-lime">g</span>).
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onReplayIntro}
              className="min-h-[46px] px-6 rounded-full bg-blush text-olive text-[13.5px] font-semibold hover:bg-lime transition-colors cursor-pointer"
            >
              Rever entrada animada
            </button>
            <button
              type="button"
              onClick={() => onNavigate('seletor')}
              className="min-h-[46px] px-6 rounded-full border border-blush/45 text-blush text-[13.5px] font-medium hover:bg-blush hover:text-olive transition-colors cursor-pointer"
            >
              Abrir seletor
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-[28px] border border-canvas/15 p-6 bg-white/[0.04]">
          <h2 className="font-display text-[20px] font-medium text-canvas">
            Atalhos de teclado (desktop)
          </h2>
          <dl className="mt-3 space-y-2 text-[13.5px] divide-y divide-canvas/10">
            <div className="pt-2 flex justify-between gap-4">
              <dt className="text-canvas/75">Mudar de ecrã</dt>
              <dd className="font-mono text-blush">1 – 5</dd>
            </div>
            <div className="pt-2 flex justify-between gap-4">
              <dt className="text-canvas/75">Pesquisar no seletor ou catálogo</dt>
              <dd className="font-mono text-blush">/</dd>
            </div>
            <div className="pt-2 flex justify-between gap-4">
              <dt className="text-canvas/75">Voltar do detalhe</dt>
              <dd className="font-mono text-blush">Esc</dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="rounded-[28px] border border-canvas/15 p-6 md:p-7 bg-white/[0.04]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-canvas/15">
          <div>
            <h2 className="font-display text-[22px] font-medium text-canvas">
              Estados da interface (pré-visualização)
            </h2>
            <p className="text-[13.5px] text-canvas/75 mt-0.5">
              Abre o ecrã Resultados diretamente num dos quatro estados previstos em português.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('inicio')}
            className="min-h-[44px] px-5 rounded-full bg-blush text-[13px] font-semibold text-olive hover:bg-lime cursor-pointer self-start transition-colors"
          >
            Ir para o início
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-5">
          {(
            [
              { id: 'sucesso', label: 'Sucesso', desc: 'Correspondências «tens X de Y»' },
              { id: 'vazio', label: 'Vazio', desc: 'Sem ingredientes escolhidos' },
              { id: 'sem-resultados', label: 'Sem resultados', desc: 'Combinação sem bebidas' },
              { id: 'erro', label: 'Erro', desc: 'Falha recuperável de leitura' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onInspectResultState(item.id)}
              className="min-h-[76px] p-4 rounded-[22px] border border-canvas/20 bg-white/[0.03] hover:border-blush hover:bg-blush hover:text-olive text-canvas text-left transition-colors cursor-pointer group"
            >
              <span className="block text-[14.5px] font-semibold">{item.label}</span>
              <span className="block mt-1 text-[12px] opacity-75 leading-snug">{item.desc}</span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <h2 className="font-display text-[22px] font-medium text-canvas mb-4">
          Sistema visual · paleta exclusiva de 4 cores
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {PALETTE_SWATCHES.map((swatch) => (
            <div
              key={swatch.hex}
              className="rounded-[24px] border border-canvas/20 p-3.5 bg-white/[0.04]"
            >
              <div
                className="h-16 w-full rounded-[16px] border border-canvas/25"
                style={{ backgroundColor: swatch.hex }}
              />
              <p className="mt-3 font-mono text-[13px] font-medium text-blush">{swatch.hex}</p>
              <p className="text-[13.5px] font-medium text-canvas mt-0.5">{swatch.name}</p>
              <p className="text-[12px] text-canvas/70 mt-0.5">{swatch.role}</p>
            </div>
          ))}
        </div>
      </div>

      <div>
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-4">
          <h2 className="font-display text-[22px] font-medium text-canvas">
            Créditos de fotografia
          </h2>
          <span className="font-mono text-[12px] text-blush">
            Todas as {RECIPES.length} bebidas e {INGREDIENTS.length} ingredientes com imagem · exemplo
          </span>
        </div>

        <div className="rounded-[24px] border border-canvas/20 bg-white/[0.04] overflow-x-auto">
          <table className="w-full text-left border-collapse text-[13px]">
            <thead>
              <tr className="border-b border-canvas/20 text-blush font-mono text-[11.5px]">
                <th className="py-3.5 px-4 font-medium">Elemento</th>
                <th className="py-3.5 px-4 font-medium">Tipo</th>
                <th className="py-3.5 px-4 font-medium">Autor</th>
                <th className="py-3.5 px-4 font-medium">Fonte</th>
                <th className="py-3.5 px-4 font-medium">Licença</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-canvas/10">
              {creditRows.map((row, idx) => (
                <tr key={idx}>
                  <td className="py-3 px-4 font-medium text-canvas">{row.title}</td>
                  <td className="py-3 px-4 text-canvas/75">{row.kind}</td>
                  <td className="py-3 px-4 text-canvas/80">{row.credit.author}</td>
                  <td className="py-3 px-4 text-canvas/80">{row.credit.source}</td>
                  <td className="py-3 px-4 font-mono text-[12px] text-canvas/75">
                    {row.credit.license}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};
