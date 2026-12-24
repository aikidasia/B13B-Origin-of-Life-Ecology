import Phaser from 'phaser';
import { LINEAGES, SOLUTIONS, SOLUTION_ORDER } from './data';
import type { SolutionId } from '../types';

export interface TreeNodeVisual {
  lineageId: string;
  solutionId: SolutionId;
  x: number;
  y: number;
  badge: Phaser.GameObjects.Image;
  label: Phaser.GameObjects.Text;
  ring: Phaser.GameObjects.Arc;
}

export class TreePanel {
  private scene: Phaser.Scene;
  private container: Phaser.GameObjects.Container;
  private bgGfx: Phaser.GameObjects.Graphics;
  private branchGfx: Phaser.GameObjects.Graphics;
  private titleText: Phaser.GameObjects.Text;
  private countText: Phaser.GameObjects.Text;
  private rootLabel: Phaser.GameObjects.Text;
  private clusterLabels: Map<SolutionId, Phaser.GameObjects.Text> = new Map();
  private nodes: Map<string, TreeNodeVisual> = new Map();
  private settled: Set<string> = new Set();

  private rect = { x: 0, y: 0, w: 300, h: 500 };

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.container = scene.add.container(0, 0).setDepth(20);
    this.bgGfx = scene.add.graphics();
    this.branchGfx = scene.add.graphics();
    this.container.add([this.bgGfx, this.branchGfx]);

    this.titleText = scene.add
      .text(0, 0, 'TREE OF LIFE', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '16px',
        color: '#F5EFE2',
        fontStyle: 'bold',
      })
      .setOrigin(0, 0.5);

    this.countText = scene.add
      .text(0, 0, '0 / 16', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '14px',
        color: '#E8C56E',
        fontStyle: 'bold',
      })
      .setOrigin(1, 0.5);

    this.rootLabel = scene.add
      .text(0, 0, 'ROOT', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '10px',
        color: '#9FB3C8',
      })
      .setOrigin(0.5, 0.5);

    this.container.add([this.titleText, this.countText, this.rootLabel]);

    for (const solId of SOLUTION_ORDER) {
      const sol = SOLUTIONS[solId];
      const lbl = scene.add
        .text(0, 0, sol.shortName.toUpperCase(), {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: '10px',
          color: sol.colorHex,
          fontStyle: 'bold',
        })
        .setOrigin(0, 0.5);
      this.clusterLabels.set(solId, lbl);
      this.container.add(lbl);
    }

    for (const lin of LINEAGES) {
      const sol = SOLUTIONS[lin.solutionId];
      const ring = scene.add
        .arc(0, 0, 10, 0, 360, false, 0x243444, 1)
        .setStrokeStyle(2, 0x4b6278, 0.9);
      const badge = scene.add
        .image(0, 0, `badge_${lin.solutionId}`)
        .setDisplaySize(22, 22)
        .setVisible(false);
      const label = scene.add
        .text(0, 0, lin.name, {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: '12px',
          color: '#7B90A6',
        })
        .setOrigin(0, 0.5);

      this.container.add([ring, badge, label]);
      this.nodes.set(lin.id, {
        lineageId: lin.id,
        solutionId: lin.solutionId,
        x: 0,
        y: 0,
        badge,
        label,
        ring,
      });
    }
  }

  public setSettled(settledIds: Set<string>): void {
    this.settled = new Set(settledIds);
    this.countText.setText(`${this.settled.size} / ${LINEAGES.length}`);
    for (const [id, node] of this.nodes) {
      const isDone = this.settled.has(id);
      const sol = SOLUTIONS[node.solutionId];
      node.badge.setVisible(isDone);
      node.ring.setVisible(!isDone);
      node.label.setColor(isDone ? '#F5EFE2' : '#71879E');
      if (isDone) {
        node.ring.setStrokeStyle(2, sol.colorInt, 1);
      }
    }
    this.redrawBranches();
  }

  public markSettledAnimated(lineageId: string): void {
    this.settled.add(lineageId);
    this.countText.setText(`${this.settled.size} / ${LINEAGES.length}`);
    const node = this.nodes.get(lineageId);
    if (node) {
      node.ring.setVisible(false);
      node.badge.setVisible(true);
      node.label.setColor('#F5EFE2');
      const targetScale = node.badge.scaleX;
      node.badge.setScale(targetScale * 1.9);
      this.scene.tweens.add({
        targets: node.badge,
        scaleX: targetScale,
        scaleY: targetScale,
        duration: 380,
        ease: 'Back.easeOut',
      });
    }
    this.redrawBranches();
  }

  public getNodeWorldPos(lineageId: string): { x: number; y: number } {
    const node = this.nodes.get(lineageId);
    if (!node) return { x: this.rect.x + this.rect.w * 0.5, y: this.rect.y + this.rect.h * 0.5 };
    return { x: node.x, y: node.y };
  }

  public layout(x: number, y: number, w: number, h: number): void {
    this.rect = { x, y, w, h };
    const compact = h < 420 || w < 240;

    this.bgGfx.clear();
    // Museum slate blueprint inset
    this.bgGfx.fillStyle(0x1b2632, 1);
    this.bgGfx.fillRoundedRect(x, y, w, h, 14);
    this.bgGfx.lineStyle(2, 0xc99a45, 0.75);
    this.bgGfx.strokeRoundedRect(x, y, w, h, 14);

    // Subtle blueprint grid lines inside panel
    this.bgGfx.lineStyle(1, 0x2c3f52, 0.45);
    const step = compact ? 22 : 28;
    for (let gx = x + step; gx < x + w - 4; gx += step) {
      this.bgGfx.lineBetween(gx, y + 34, gx, y + h - 8);
    }
    for (let gy = y + 36; gy < y + h - 4; gy += step) {
      this.bgGfx.lineBetween(x + 8, gy, x + w - 8, gy);
    }

    // Header separator
    const headerH = compact ? 28 : 36;
    this.bgGfx.lineStyle(1, 0x3b5268, 0.85);
    this.bgGfx.lineBetween(x + 12, y + headerH, x + w - 12, y + headerH);

    this.titleText
      .setFontSize(compact ? '13px' : '15px')
      .setPosition(x + 14, y + headerH * 0.52);
    this.countText
      .setFontSize(compact ? '12px' : '14px')
      .setPosition(x + w - 14, y + headerH * 0.52);

    // Position the 16 lineage leaf nodes grouped by convergent cluster with clean cluster headers
    const topPad = y + headerH + (compact ? 6 : 10);
    const botPad = y + h - (compact ? 8 : 12);
    const usableH = Math.max(120, botPad - topPad);

    const rootX = x + Math.max(16, w * 0.08);
    const midX = x + w * 0.20;
    const leafX = x + w * 0.34;

    this.rootLabel
      .setFontSize(compact ? '8px' : '9px')
      .setPosition(rootX, topPad + usableH * 0.5 + (compact ? 12 : 16));

    // Each cluster gets a dedicated header row (0.75 unit) + 1 unit per lineage + 0.25 gap
    const headerUnit = compact ? 0.55 : 0.72;
    const gapUnit = compact ? 0.15 : 0.25;
    const totalUnits = LINEAGES.length + SOLUTION_ORDER.length * (headerUnit + gapUnit);
    const unitH = usableH / totalUnits;
    const badgeSize = compact
      ? Math.max(14, Math.min(18, unitH * 0.88))
      : Math.max(18, Math.min(24, unitH * 0.88));
    const fontSize = compact ? '10px' : '12px';

    let cursorY = topPad + unitH * 0.35;
    for (const solId of SOLUTION_ORDER) {
      const group = LINEAGES.filter((l) => l.solutionId === solId);

      // Cluster header neatly above its group — zero overlap with circles!
      const clbl = this.clusterLabels.get(solId);
      if (clbl) {
        clbl
          .setVisible(true)
          .setFontSize(compact ? '8px' : '10px')
          .setPosition(midX, cursorY);
      }
      cursorY += unitH * headerUnit;

      for (const lin of group) {
        const node = this.nodes.get(lin.id);
        if (node) {
          node.x = leafX;
          node.y = cursorY;
          node.ring.setPosition(leafX, cursorY).setRadius(badgeSize * 0.38);
          node.badge.setPosition(leafX, cursorY).setDisplaySize(badgeSize, badgeSize);
          node.label
            .setFontSize(fontSize)
            .setPosition(leafX + badgeSize * 0.6 + 5, cursorY);
        }
        cursorY += unitH;
      }

      cursorY += unitH * gapUnit;
    }

    this.redrawBranches();
  }

  private redrawBranches(): void {
    const { x, w } = this.rect;
    this.branchGfx.clear();

    const rootX = x + Math.max(16, w * 0.08);
    const midX = x + w * 0.20;

    const clusterCenters: { solId: SolutionId; y: number; anySettled: boolean }[] = [];

    for (const solId of SOLUTION_ORDER) {
      const group = LINEAGES.filter((l) => l.solutionId === solId);
      const sol = SOLUTIONS[solId];
      const ys = group.map((g) => this.nodes.get(g.id)?.y ?? 0);
      const minY = Math.min(...ys);
      const maxY = Math.max(...ys);
      const midY = (minY + maxY) * 0.5;
      const anySettled = group.some((g) => this.settled.has(g.id));
      clusterCenters.push({ solId, y: midY, anySettled });

      // Vertical spine for this convergent clade
      this.branchGfx.lineStyle(anySettled ? 2.5 : 1.5, anySettled ? sol.colorInt : 0x3b5268, anySettled ? 0.9 : 0.65);
      this.branchGfx.lineBetween(midX, minY, midX, maxY);

      // Horizontal twigs to each lineage leaf
      for (const lin of group) {
        const node = this.nodes.get(lin.id);
        if (!node) continue;
        const isDone = this.settled.has(lin.id);
        this.branchGfx.lineStyle(isDone ? 2.5 : 1.5, isDone ? sol.colorInt : 0x3b5268, isDone ? 1 : 0.6);
        this.branchGfx.lineBetween(midX, node.y, node.x - 10, node.y);
      }
    }

    if (clusterCenters.length > 0) {
      const topY = clusterCenters[0].y;
      const botY = clusterCenters[clusterCenters.length - 1].y;
      const rootY = (topY + botY) * 0.5;

      // Main trunk spine
      this.branchGfx.lineStyle(2.5, 0xc99a45, 0.8);
      this.branchGfx.lineBetween(rootX, topY, rootX, botY);

      // Root node dot
      this.branchGfx.fillStyle(0xe8c56e, 1);
      this.branchGfx.fillCircle(rootX, rootY, 5);

      // Branches from main trunk to each convergent cluster
      for (const c of clusterCenters) {
        const sol = SOLUTIONS[c.solId];
        this.branchGfx.lineStyle(c.anySettled ? 2.5 : 1.5, c.anySettled ? sol.colorInt : 0x4b6278, c.anySettled ? 0.95 : 0.7);
        this.branchGfx.lineBetween(rootX, c.y, midX, c.y);
        this.branchGfx.fillStyle(c.anySettled ? sol.colorInt : 0x4b6278, 1);
        this.branchGfx.fillCircle(midX, c.y, 3.5);
      }
    }
  }
}
