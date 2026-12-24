import type { GenerationNode, SpeciesConfig } from './types';

/**
 * Renders a compact branching trait-evolution SVG tree inside `container`.
 * Shows surviving lineage trunk, culled dead-end twigs, outcross diamonds,
 * extreme warnings, and milestone stars.
 */
export function renderEvolutionTree(
  container: HTMLElement,
  history: GenerationNode[],
  species: SpeciesConfig,
  selectedGen: number | null,
  onSelectGen: (gen: number) => void
): void {
  const stepX = 76;
  const padL = 34;
  const padR = 34;
  const svgW = Math.max(320, padL + padR + Math.max(0, history.length - 1) * stepX);
  const svgH = 74;
  const midY = 38;

  const parts: string[] = [];
  parts.push(
    `<svg class="tree-svg" width="${svgW}" height="${svgH}" viewBox="0 0 ${svgW} ${svgH}" role="img" aria-label="Trait evolution tree">`
  );

  // Connecting trunk lines & culled dead-end twigs
  for (let i = 0; i < history.length; i++) {
    const node = history[i];
    const x = padL + i * stepX;

    if (i > 0) {
      const prevX = padL + (i - 1) * stepX;
      const stroke = node.hadSterility
        ? '#B5332A'
        : node.hadOutcross
          ? '#35606C'
          : '#2D6A4F';
      parts.push(
        `<line x1="${prevX}" y1="${midY}" x2="${x}" y2="${midY}" stroke="${stroke}" stroke-width="2.6" stroke-linecap="round" />`
      );
    }

    // Small culled twigs branching up/down
    const twigs = Math.min(3, node.culledCount);
    for (let t = 0; t < twigs; t++) {
      const dir = t % 2 === 0 ? -1 : 1;
      const tx = x + 16 + t * 5;
      const ty = midY + dir * (16 + (t === 2 ? 7 : 0));
      parts.push(
        `<path d="M ${x} ${midY} Q ${x + 8} ${midY + dir * 6} ${tx} ${ty}" fill="none" stroke="rgba(166, 94, 68, 0.45)" stroke-width="1.3" stroke-dasharray="2.5 2" />`
      );
      parts.push(`<circle cx="${tx}" cy="${ty}" r="2.2" fill="rgba(166, 94, 68, 0.55)" />`);
    }
  }

  // Generation nodes
  for (let i = 0; i < history.length; i++) {
    const node = history[i];
    const x = padL + i * stepX;
    const isActive = selectedGen === node.generation || (selectedGen === null && i === history.length - 1);
    const fill = node.milestoneId
      ? '#D99B26'
      : node.hadSterility
        ? '#B5332A'
        : node.hadOutcross
          ? '#35606C'
          : '#2D6A4F';

    const ring = isActive
      ? `<circle cx="${x}" cy="${midY}" r="14" fill="none" stroke="${species.accentColor}" stroke-width="2" stroke-dasharray="3 2" />`
      : '';

    const shape = node.hadOutcross
      ? `<polygon points="${x},${midY - 10} ${x + 10},${midY} ${x},${midY + 10} ${x - 10},${midY}" fill="${fill}" stroke="#1C2B22" stroke-width="1.5" />`
      : `<circle cx="${x}" cy="${midY}" r="9.5" fill="${fill}" stroke="#1C2B22" stroke-width="1.5" />`;

    const badge = node.milestoneId
      ? `<text x="${x}" y="${midY - 14}" text-anchor="middle" font-size="11" fill="#D99B26">&#9733;</text>`
      : node.hadExtreme
        ? `<circle cx="${x + 8}" cy="${midY - 8}" r="3.5" fill="#B5332A" stroke="#FAF6EB" stroke-width="1" />`
        : '';

    parts.push(
      `<g class="tree-node" data-gen="${node.generation}" style="cursor:pointer">` +
        ring +
        shape +
        badge +
        `<text x="${x}" y="${midY + 3.5}" text-anchor="middle" font-family="SpaceMono, monospace" font-size="9" font-weight="700" fill="#FAF6EB">G${node.generation}</text>` +
        `<text x="${x}" y="${midY + 24}" text-anchor="middle" font-family="SpaceMono, monospace" font-size="9" fill="#3B4A41">${node.diversity}%</text>` +
        `</g>`
    );
  }

  parts.push('</svg>');
  container.innerHTML = parts.join('');

  // Auto-scroll to latest generation
  container.scrollLeft = container.scrollWidth;

  container.querySelectorAll<SVGGElement>('.tree-node').forEach((el) => {
    el.addEventListener('click', () => {
      const gen = Number(el.dataset.gen);
      if (Number.isFinite(gen)) onSelectGen(gen);
    });
  });
}
