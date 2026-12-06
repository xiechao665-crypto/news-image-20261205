// WORLD IN ONE DAY — Saturday 5 December 2026
// A front-page image drawn entirely in code (Node 22, standard library only).
// No network, no external images, no fonts on disk: every letter is drawn from
// a 5x7 bitmap font defined below, and every picture is drawn pixel by pixel.
// Deterministic: the same input always writes the same PNG bytes.
// Run: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { deflateSync } from 'node:zlib';

const W = 1024;
const H = 1024;

// ---- colours ----
const PAPER: [number, number, number] = [247, 242, 231];
const INK: [number, number, number] = [20, 20, 22];
const RED: [number, number, number] = [178, 34, 34];
const BLUE: [number, number, number] = [28, 68, 128];
const GOLD: [number, number, number] = [196, 148, 32];
const TEAL: [number, number, number] = [16, 110, 110];
const WHITE: [number, number, number] = [255, 255, 255];
const GREY: [number, number, number] = [90, 90, 96];
const LIGHT: [number, number, number] = [226, 220, 205];

type RGB = [number, number, number];
const buf = new Uint8Array(W * H * 3);

function fill(c: RGB): void {
  for (let i = 0; i < W * H; i++) {
    buf[i * 3] = c[0];
    buf[i * 3 + 1] = c[1];
    buf[i * 3 + 2] = c[2];
  }
}

function px(x: number, y: number, c: RGB): void {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3;
  buf[i] = c[0];
  buf[i + 1] = c[1];
  buf[i + 2] = c[2];
}

function rect(x: number, y: number, w: number, h: number, c: RGB): void {
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) px(i, j, c);
}

function frame(x: number, y: number, w: number, h: number, c: RGB, t = 2): void {
  rect(x, y, w, t, c);
  rect(x, y + h - t, w, t, c);
  rect(x, y, t, h, c);
  rect(x + w - t, y, t, h, c);
}

function hline(x: number, y: number, w: number, c: RGB, t = 1): void {
  rect(x, y, w, t, c);
}

function line(x0: number, y0: number, x1: number, y1: number, c: RGB): void {
  const dx = Math.abs(x1 - x0);
  const dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  let x = x0;
  let y = y0;
  for (;;) {
    px(x, y, c);
    px(x + 1, y, c);
    if (x === x1 && y === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) {
      err += dy;
      x += sx;
    }
    if (e2 <= dx) {
      err += dx;
      y += sy;
    }
  }
}

function circle(cx: number, cy: number, r: number, c: RGB): void {
  for (let y = -r; y <= r; y++) {
    for (let x = -r; x <= r; x++) {
      if (x * x + y * y <= r * r) px(cx + x, cy + y, c);
    }
  }
}

function tri(x0: number, y0: number, x1: number, y1: number, x2: number, y2: number, c: RGB): void {
  const minX = Math.min(x0, x1, x2);
  const maxX = Math.max(x0, x1, x2);
  const minY = Math.min(y0, y1, y2);
  const maxY = Math.max(y0, y1, y2);
  const d = (ax: number, ay: number, bx: number, by: number, cx: number, cy: number): number =>
    (cx - bx) * (ay - by) - (ax - bx) * (cy - by);
  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      const d0 = d(x0, y0, x1, y1, x, y);
      const d1 = d(x1, y1, x2, y2, x, y);
      const d2 = d(x2, y2, x0, y0, x, y);
      const neg = d0 < 0 || d1 < 0 || d2 < 0;
      const pos = d0 > 0 || d1 > 0 || d2 > 0;
      if (!(neg && pos)) px(x, y, c);
    }
  }
}

// ---- 5x7 bitmap font (uppercase only; text is upper-cased before drawing) ----
const FONT: Record<string, string[]> = {
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
  C: ['01110', '10001', '10000', '10000', '10000', '10001', '01110'],
  D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  F: ['11111', '10000', '10000', '11110', '10000', '10000', '10000'],
  G: ['01110', '10001', '10000', '10111', '10001', '10001', '01111'],
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  I: ['01110', '00100', '00100', '00100', '00100', '00100', '01110'],
  J: ['00111', '00010', '00010', '00010', '00010', '10010', '01100'],
  K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
  N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  Q: ['01110', '10001', '10001', '10001', '10101', '10010', '01101'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  V: ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
  W: ['10001', '10001', '10001', '10101', '10101', '11011', '10001'],
  X: ['10001', '10001', '01010', '00100', '01010', '10001', '10001'],
  Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
  Z: ['11111', '00001', '00010', '00100', '01000', '10000', '11111'],
  '0': ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00110', '01000', '10000', '11111'],
  '3': ['11111', '00010', '00100', '00010', '00001', '10001', '01110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  '6': ['00110', '01000', '10000', '11110', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00010', '01100'],
  ' ': ['00000', '00000', '00000', '00000', '00000', '00000', '00000'],
  '.': ['00000', '00000', '00000', '00000', '00000', '01100', '01100'],
  ',': ['00000', '00000', '00000', '00000', '01100', '00100', '01000'],
  ':': ['00000', '01100', '01100', '00000', '01100', '01100', '00000'],
  ';': ['00000', '01100', '01100', '00000', '01100', '00100', '01000'],
  '!': ['00100', '00100', '00100', '00100', '00100', '00000', '00100'],
  '?': ['01110', '10001', '00001', '00110', '00100', '00000', '00100'],
  "'": ['00100', '00100', '01000', '00000', '00000', '00000', '00000'],
  '-': ['00000', '00000', '00000', '01110', '00000', '00000', '00000'],
  '/': ['00001', '00010', '00010', '00100', '01000', '01000', '10000'],
  '(': ['00010', '00100', '01000', '01000', '01000', '00100', '00010'],
  ')': ['01000', '00100', '00010', '00010', '00010', '00100', '01000'],
  '&': ['01100', '10010', '10100', '01000', '10101', '10010', '01101'],
  '%': ['11001', '11010', '00010', '00100', '01000', '01011', '10011'],
  '+': ['00000', '00100', '00100', '11111', '00100', '00100', '00000'],
  '=': ['00000', '00000', '11111', '00000', '11111', '00000', '00000'],
  $: ['00100', '01111', '10100', '01110', '00101', '11110', '00100'],
};

function textWidth(s: string, scale: number): number {
  return s.length * 6 * scale - scale;
}

function drawText(x: number, y: number, s: string, scale: number, c: RGB): void {
  const up = s.toUpperCase();
  let cx = x;
  for (const ch of up) {
    const g = FONT[ch] ?? FONT['?']!;
    for (let r = 0; r < 7; r++) {
      for (let col = 0; col < 5; col++) {
        if (g[r]![col] === '1') rect(cx + col * scale, y + r * scale, scale, scale, c);
      }
    }
    cx += 6 * scale;
  }
}

function drawTextCentred(cx: number, y: number, s: string, scale: number, c: RGB): void {
  drawText(cx - Math.floor(textWidth(s, scale) / 2), y, s, scale, c);
}

// Word-wrap: returns lines that fit maxWidth pixels at the given scale.
function wrap(s: string, scale: number, maxWidth: number): string[] {
  const words = s.toUpperCase().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    const next = cur ? cur + ' ' + w : w;
    if (textWidth(next, scale) <= maxWidth) {
      cur = next;
    } else {
      if (cur) lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

function drawLines(x: number, y: number, lines: string[], scale: number, c: RGB, gap = 2): number {
  let yy = y;
  for (const ln of lines) {
    drawText(x, yy, ln, scale, c);
    yy += 7 * scale + gap;
  }
  return yy;
}

// ---- drawn scenes (one per story panel) ----
const NAVY: RGB = [24, 48, 96];
const SKY: RGB = [135, 180, 215];
const SEA: RGB = [32, 96, 140];
const SAND: RGB = [214, 182, 120];
const FIRE: RGB = [240, 120, 20];
const FLAME: RGB = [250, 200, 40];

function sceneUkraine(x: number, y: number, w: number, h: number): void {
  rect(x, y, w, h, NAVY);
  rect(x, y + h - 18, w, 18, [12, 24, 52]);
  // Kyiv skyline
  const b: RGB = [8, 16, 36];
  rect(x + 8, y + h - 62, 34, 44, b);
  rect(x + 48, y + h - 70, 26, 52, b);
  rect(x + 80, y + h - 52, 44, 34, b);
  rect(x + 130, y + h - 70, 30, 52, b);
  rect(x + 166, y + h - 48, 40, 30, b);
  rect(x + 212, y + h - 66, 28, 48, b);
  rect(x + 246, y + h - 56, 36, 38, b);
  // lit windows
  for (const [wx, wy] of [[16, y + h - 52], [56, y + h - 66], [92, y + h - 44], [140, y + h - 58], [178, y + h - 40], [222, y + h - 54], [258, y + h - 46]] as const)
    rect(wx, wy, 5, 6, FLAME);
  // explosion over the city
  circle(x + Math.floor(w * 0.62), y + 26, 16, FIRE);
  circle(x + Math.floor(w * 0.62), y + 26, 9, FLAME);
  circle(x + Math.floor(w * 0.30), y + 16, 8, FIRE);
  // missile trail
  line(x + 20, y + 10, x + Math.floor(w * 0.30), y + 16, WHITE);
  line(x + 30, y + 6, x + Math.floor(w * 0.30), y + 16, WHITE);
  // Ukrainian flag stripe
  rect(x, y + h - 6, w, 3, [40, 110, 200]);
  rect(x, y + h - 3, w, 3, [250, 210, 40]);
}

function sceneHormuz(x: number, y: number, w: number, h: number): void {
  rect(x, y, w, h, SKY);
  circle(x + w - 52, y + 24, 18, FLAME);
  rect(x, y + Math.floor(h * 0.55), w, h - Math.floor(h * 0.55), SEA);
  // waves
  for (let i = 0; i < 5; i++) hline(x + 10 + i * 62, y + Math.floor(h * 0.62) + (i % 2) * 8, 44, WHITE, 2);
  // tanker
  rect(x + 18, y + h - 34, 120, 16, [20, 20, 24]);
  rect(x + 34, y + h - 52, 34, 18, [220, 220, 220]);
  rect(x + 96, y + h - 46, 8, 12, RED);
  // F-16 jet, diving
  const jx = x + Math.floor(w * 0.58);
  const jy = y + 30;
  tri(jx, jy, jx + 66, jy + 14, jx + 10, jy + 12, [70, 76, 84]);
  tri(jx + 18, jy + 12, jx + 34, jy + 26, jx + 26, jy + 10, [70, 76, 84]);
  tri(jx + 44, jy + 13, jx + 58, jy + 24, jx + 50, jy + 12, [70, 76, 84]);
  // smoke trail
  line(jx - 6, jy + 2, jx - 46, y + 6, WHITE);
  line(jx - 6, jy + 8, jx - 40, y + 16, WHITE);
}

function sceneFortHood(x: number, y: number, w: number, h: number): void {
  rect(x, y, w, h, [210, 205, 190]);
  // US flag
  const fx = x + 14;
  const fy = y + 10;
  for (let i = 0; i < 7; i++) rect(fx, fy + i * 6, 150, 3, i % 2 === 0 ? RED : WHITE);
  rect(fx, fy, 60, 22, BLUE);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) circle(fx + 6 + c * 11, fy + 5 + r * 7, 1, WHITE);
  // courthouse / base building
  rect(x + 180, y + h - 40, 120, 40, [120, 116, 108]);
  tri(x + 176, y + h - 40, x + 304, y + h - 40, x + 240, y + h - 58, [90, 86, 80]);
  for (let i = 0; i < 4; i++) rect(x + 194 + i * 26, y + h - 32, 10, 32, WHITE);
}

function sceneReko(x: number, y: number, w: number, h: number): void {
  rect(x, y, w, h, [235, 205, 150]);
  // desert mountains
  tri(x, y + h - 30, x + 90, y + h - 30, x + 45, y + 18, [150, 105, 60]);
  tri(x + 70, y + h - 30, x + 190, y + h - 30, x + 130, y + 8, [120, 82, 46]);
  tri(x + 170, y + h - 30, x + 300, y + h - 30, x + 235, y + 24, [150, 105, 60]);
  rect(x, y + h - 30, w, 30, SAND);
  // mine pit + truck
  rect(x + 40, y + h - 52, 90, 22, [90, 70, 40]);
  rect(x + 150, y + h - 48, 70, 18, [40, 40, 44]);
  circle(x + 164, y + h - 26, 7, INK);
  circle(x + 204, y + h - 26, 7, INK);
  // red alert flag
  line(x + 250, y + 12, x + 250, y + 52, INK);
  tri(x + 250, y + 12, x + 282, y + 20, x + 250, y + 28, RED);
}

function sceneFujian(x: number, y: number, w: number, h: number): void {
  rect(x, y, w, h, [40, 40, 46]);
  // tunnel mouth, kept inside the scene
  rect(x + 36, y + 10, w - 72, h - 10, [70, 70, 78]);
  rect(x + 52, y + 20, w - 104, h - 20, [16, 16, 20]);
  // road
  rect(x, y + h - 14, w, 14, [110, 110, 114]);
  hline(x, y + h - 8, w, [250, 220, 60], 2);
  // truck + flames
  rect(x + 60, y + h - 40, 96, 20, [200, 60, 40]);
  rect(x + 156, y + h - 36, 30, 16, [200, 60, 40]);
  circle(x + 78, y + h - 16, 5, INK);
  circle(x + 170, y + h - 16, 5, INK);
  circle(x + 108, y + h - 44, 11, FIRE);
  circle(x + 108, y + h - 44, 6, FLAME);
  circle(x + 132, y + h - 48, 7, FIRE);
}

function scenePolitics(x: number, y: number, w: number, h: number): void {
  rect(x, y, w, h, SKY);
  circle(x + w - 40, y + 22, 14, FLAME);
  // White House
  rect(x + 60, y + h - 46, 190, 46, WHITE);
  tri(x + 60, y + h - 46, x + 250, y + h - 46, x + 155, y + h - 72, WHITE);
  circle(x + 155, y + h - 74, 10, WHITE);
  for (let i = 0; i < 5; i++) rect(x + 76 + i * 34, y + h - 38, 12, 38, [200, 205, 210]);
  rect(x, y + h - 12, w, 12, [60, 110, 60]);
  // flag
  line(x + 20, y + 12, x + 20, y + 56, INK);
  tri(x + 20, y + 12, x + 52, y + 19, x + 20, y + 26, RED);
}

function sceneGambia(x: number, y: number, w: number, h: number): void {
  rect(x, y, w, h, [250, 225, 160]);
  circle(x + w - 46, y + 22, 16, [240, 140, 30]);
  // ballot box
  rect(x + 90, y + h - 40, 120, 40, [30, 120, 80]);
  rect(x + 80, y + h - 48, 140, 10, [20, 90, 60]);
  rect(x + 140, y + h - 56, 20, 8, INK);
  // marbles (Gambia votes with marbles)
  circle(x + 110, y + h - 62, 6, RED);
  circle(x + 130, y + h - 68, 6, BLUE);
  circle(x + 152, y + h - 62, 6, GOLD);
  circle(x + 172, y + h - 68, 6, [40, 160, 60]);
  // voters
  circle(x + 40, y + h - 52, 10, [120, 80, 50]);
  rect(x + 30, y + h - 42, 20, 42, [60, 90, 160]);
  circle(x + 260, y + h - 52, 10, [80, 60, 40]);
  rect(x + 250, y + h - 42, 20, 42, [180, 60, 60]);
}

function sceneTunisia(x: number, y: number, w: number, h: number): void {
  rect(x, y, w, h, SKY);
  rect(x, y + Math.floor(h * 0.45), w, h - Math.floor(h * 0.45), SEA);
  for (let i = 0; i < 6; i++) hline(x + 8 + i * 52, y + Math.floor(h * 0.55) + (i % 2) * 10, 40, WHITE, 2);
  // small boat
  tri(x + 90, y + h - 52, x + 210, y + h - 52, x + 100, y + h - 30, [90, 60, 30]);
  tri(x + 90, y + h - 52, x + 210, y + h - 52, x + 200, y + h - 30, [70, 46, 22]);
  line(x + 150, y + h - 52, x + 150, y + h - 68, INK);
  tri(x + 150, y + h - 68, x + 178, y + h - 56, x + 150, y + h - 56, WHITE);
  // life ring
  circle(x + 250, y + h - 40, 12, [240, 240, 240]);
  circle(x + 250, y + h - 40, 6, SEA);
}

// ---- panel helpers ----
function tagBand(x: number, y: number, w: number, tag: string, c: RGB): void {
  rect(x, y, w, 24, c);
  drawText(x + 8, y + 5, tag, 2, WHITE);
}

function panel(x: number, y: number, w: number, h: number, tag: string, tagColor: RGB, scene: (x: number, y: number, w: number, h: number) => void, headline: string, deck: string): void {
  frame(x, y, w, h, INK, 2);
  scene(x + 2, y + 2, w - 4, 74);
  tagBand(x + 2, y + 76, w - 4, tag, tagColor);
  const hl = wrap(headline, 3, w - 20);
  let yy = drawLines(x + 10, y + 108, hl.slice(0, 2), 3, INK);
  const dk = wrap(deck, 2, w - 20);
  drawLines(x + 10, yy + 4, dk.slice(0, 2), 2, [60, 60, 64]);
}

// ---- mini stories (two short items in one panel) ----
function miniPanel(x: number, y: number, w: number, h: number, items: { c: RGB; head: string; deck: string }[]): void {
  frame(x, y, w, h, INK, 2);
  let yy = y + 10;
  for (const it of items) {
    rect(x + 10, yy + 2, 12, 12, it.c);
    const hl = wrap(it.head, 2, w - 44);
    yy = drawLines(x + 28, yy, hl.slice(0, 2), 2, INK);
    const dk = wrap(it.deck, 2, w - 44);
    yy = drawLines(x + 28, yy + 2, dk.slice(0, 1), 2, [60, 60, 64]);
    yy += 8;
    if (it !== items[items.length - 1]) hline(x + 10, yy - 2, w - 20, LIGHT, 2);
  }
}

// ---- PNG encoding (standard library only) ----
const CRC_TABLE: number[] = (() => {
  const t: number[] = [];
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t.push(c >>> 0);
  }
  return t;
})();

function crc32(b: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < b.length; i++) c = CRC_TABLE[(c ^ b[i]!) & 0xff]! ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Uint8Array): Uint8Array {
  const out = new Uint8Array(12 + data.length);
  const dv = new DataView(out.buffer);
  dv.setUint32(0, data.length);
  for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
  out.set(data, 8);
  const crc = crc32(out.subarray(4, 8 + data.length));
  dv.setUint32(8 + data.length, crc);
  return out;
}

function encodePng(): Uint8Array {
  const raw = new Uint8Array(H * (1 + W * 3));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 3)] = 0;
    raw.set(buf.subarray(y * W * 3, (y + 1) * W * 3), y * (1 + W * 3) + 1);
  }
  const idat = deflateSync(raw, { level: 9 });
  const ihdr = new Uint8Array(13);
  const dv = new DataView(ihdr.buffer);
  dv.setUint32(0, W);
  dv.setUint32(4, H);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // colour type RGB
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const sig = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const parts = [sig, chunk('IHDR', ihdr), chunk('IDAT', idat), chunk('IEND', new Uint8Array(0))];
  const total = parts.reduce((n, p) => n + p.length, 0);
  const out = new Uint8Array(total);
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
}

// ---- the front page ----
function draw(): void {
  fill(PAPER);
  frame(0, 0, W, H, INK, 6);

  // Masthead
  drawTextCentred(512, 20, 'THE WORLD IN ONE DAY', 5, INK);
  hline(60, 62, 904, INK, 2);
  drawTextCentred(512, 72, 'SATURDAY 5 DECEMBER 2026', 3, RED);
  drawTextCentred(512, 104, "ONE DAY'S WORLD NEWS - 15 STORIES FROM AROUND THE WORLD", 2, [70, 70, 74]);
  hline(14, 132, 996, INK, 3);

  // Lead row
  panel(14, 142, 498, 210, 'UKRAINE - WAR', RED, sceneUkraine, 'RUSSIA KILLS AT LEAST 12 IN UKRAINE', 'Missiles hit Kyiv and the Kaniv dam on the Dnipro, Ukrainian officials said.');
  panel(524, 142, 486, 210, 'GULF - US-IRAN WAR', BLUE, sceneHormuz, 'US F-16 CRASHES NEAR HORMUZ', 'Pilot rescued, in good condition. Iran claims friendly fire.');

  // Second row
  panel(14, 364, 320, 200, 'USA - JUSTICE', INK, sceneFortHood, 'FORT HOOD SHOOTER EXECUTED', 'First military execution in decades.');
  panel(352, 364, 320, 200, 'PAKISTAN', TEAL, sceneReko, 'GUNMEN KILL 8 AT REKO DIQ MINE', 'Hostages held after the attack.');
  panel(690, 364, 320, 200, 'CHINA', RED, sceneFujian, 'TUNNEL FIRE KILLS 26 IN FUJIAN', 'Most of the 26 dead died from smoke.');

  // Third row
  panel(14, 576, 320, 200, 'USA - POLITICS', BLUE, scenePolitics, 'BOLTON JAILED, WALTZ NAMED', 'Bolton gets 6 months; Waltz is press secretary.');
  panel(352, 576, 320, 200, 'AFRICA - GAMBIA', [30, 120, 80], sceneGambia, 'GAMBIANS VOTE FOR PRESIDENT', 'Marble votes as Barrow seeks a third term.');
  panel(690, 576, 320, 200, 'AFRICA - TUNISIA', SEA, sceneTunisia, '23 MIGRANTS DIE OFF TUNISIA', '4 children among the dead; 15 rescued.');

  // Fourth row: more from the day
  miniPanel(14, 788, 320, 148, [
    { c: BLUE, head: 'DOHA: NO US-IRAN EXIT PLAN', deck: 'Leaders are frustrated.' },
    { c: RED, head: 'MI6 CHIEF WARNS OF AI RISKS', deck: 'Cyber disruption ahead.' },
  ]);
  miniPanel(352, 788, 320, 148, [
    { c: RED, head: 'BLAST KILLS 5 AT SAROV CENTRE', deck: 'No radiation threat.' },
    { c: GOLD, head: 'US JOBS FALL, MARKETS SLIDE', deck: '6,000 jobs lost.' },
  ]);
  miniPanel(690, 788, 320, 148, [
    { c: TEAL, head: 'LAGARDE TO LEAD WEF', deck: 'To head the Davos forum.' },
    { c: [120, 60, 140], head: 'TRUMP PARDONS BILLIE HOLIDAY', deck: 'Posthumous pardon.' },
  ]);

  // Footer: date check and sources
  hline(14, 948, 996, INK, 3);
  drawTextCentred(512, 958, 'ALL STORIES HAPPENED OR WERE FIRST REPORTED ON SATURDAY 5 DECEMBER 2026', 2, RED);
  drawTextCentred(512, 980, 'SOURCES: AP - REUTERS - BBC - AFP - NBC - LE MONDE - DRAWN WITH CODE', 2, [70, 70, 74]);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(outDir, { recursive: true });
draw();
const png = encodePng();
writeFileSync(join(outDir, 'entry.png'), png);
console.log(`wrote entry.png: ${png.length} bytes, ${W}x${H}`);
if (png.length > 1048576) console.error('picture cap: entry.png is over 1 MiB');
