#!/usr/bin/env node
/**
 * Vérifie la cohérence des données véhicules avant build :
 *  - registre vehicles/index.json valide, identifiants uniques ;
 *  - chaque vehicle.json : sources, arborescence, pages référencées existantes ;
 *  - chaque page : blocs connus, liens internes, sources citées, illustrations présentes ;
 *  - tips.json (facultatif) : conseils sourcés, pages existantes.
 * Usage : node scripts/validate-data.mjs   (code de sortie 1 en cas d'erreur)
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'vehicles');
const errors = [];
const warnings = [];
const err = (where, msg) => errors.push(`✗ ${where} : ${msg}`);
const warn = (where, msg) => warnings.push(`! ${where} : ${msg}`);

const BLOCK_TYPES = new Set(['text', 'heading', 'list', 'steps', 'callout', 'table', 'specs', 'torque', 'figure', 'codes']);
const CONFIDENCE = new Set(['verified', 'platform', 'unverified', 'missing']);
const STATUS = new Set(['complete', 'partial', 'missing']);
const ID_RE = /^[a-z0-9-]+$/;

function readJson(path, where) {
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch (e) {
    err(where, `JSON illisible (${e.message})`);
    return null;
  }
}

function walk(nodes, visit, seen = new Set()) {
  for (const n of nodes ?? []) {
    if (seen.has(n.id)) err('arborescence', `identifiant de nœud en double « ${n.id} »`);
    seen.add(n.id);
    visit(n);
    if (n.children) walk(n.children, visit, seen);
  }
}

function inlineLinks(text) {
  return [...String(text).matchAll(/\]\(page:([^)]+)\)/g)].map((m) => m[1]);
}

function textsOf(block) {
  const out = [];
  const push = (v) => v && out.push(typeof v === 'string' ? v : v.value ?? '', typeof v === 'object' ? v.note ?? '' : '');
  switch (block.type) {
    case 'text': case 'heading': push(block.text); break;
    case 'list': block.items.forEach(push); break;
    case 'steps': block.items.forEach((i) => { push(i.text); push(i.note); }); break;
    case 'callout': push(block.text); break;
    case 'table': block.rows.flat().forEach(push); break;
    case 'specs': block.items.forEach((i) => { push(i.value); push(i.note); }); break;
    case 'torque': block.items.forEach((i) => { push(i.fastener); push(i.note); }); break;
    case 'figure': push(block.caption); break;
    case 'codes': block.items.forEach((i) => { push(i.system); push(i.note); }); break;
  }
  return out;
}

const registry = readJson(join(ROOT, 'index.json'), 'vehicles/index.json');
if (registry) {
  if (!Array.isArray(registry.vehicles)) err('vehicles/index.json', 'champ « vehicles » manquant');
  const ids = new Set();
  for (const v of registry.vehicles ?? []) {
    const where = `véhicule ${v.id}`;
    for (const k of ['id', 'path', 'brand', 'model', 'variant', 'chassis', 'generation', 'body', 'market', 'years', 'image', 'imageAlt']) {
      if (!v[k]) err(where, `champ « ${k} » manquant dans index.json`);
    }
    if (ids.has(v.id)) err(where, 'identifiant en double');
    ids.add(v.id);
    const dir = join(ROOT, v.path ?? '');
    if (!existsSync(join(dir, 'vehicle.json'))) {
      err(where, `vehicle.json introuvable dans ${v.path}`);
      continue;
    }
    if (v.image && !existsSync(join(dir, v.image))) err(where, `image de présentation introuvable : ${v.image}`);

    const m = readJson(join(dir, 'vehicle.json'), `${v.path}/vehicle.json`);
    if (!m) continue;
    const sources = m.sources ?? {};
    for (const [sid, s] of Object.entries(sources)) {
      if (!s.title || !s.publisher || !['manufacturer', 'reference', 'community'].includes(s.kind)) err(where, `source « ${sid} » incomplète`);
    }
    for (const f of m.keyFacts ?? []) {
      if (!CONFIDENCE.has(f.confidence)) err(where, `keyFacts « ${f.label} » : fiabilité invalide`);
      if (f.source && !sources[f.source]) err(where, `keyFacts « ${f.label} » : source inconnue ${f.source}`);
    }

    const pageIds = [];
    walk(m.categories, (n) => {
      if (!n.id || !n.title) err(where, 'nœud sans id ou titre');
      if (n.page) pageIds.push(n.page);
      if (!n.page && !n.children?.length) err(where, `nœud « ${n.id} » sans page ni enfants`);
    });
    const pageSet = new Set(pageIds);
    if (pageSet.size !== pageIds.length) err(where, 'une page est référencée plusieurs fois dans le sommaire');

    const procDir = join(dir, 'procedures');
    const files = existsSync(procDir) ? readdirSync(procDir).filter((f) => f.endsWith('.json')) : [];
    for (const f of files) if (!pageSet.has(f.replace(/\.json$/, ''))) warn(where, `page orpheline (absente du sommaire) : ${f}`);

    for (const pid of pageIds) {
      const pw = `${v.id}/${pid}`;
      if (!ID_RE.test(pid)) err(pw, 'identifiant de page invalide (a-z, 0-9, -)');
      const p = readJson(join(procDir, `${pid}.json`), pw);
      if (!p) continue;
      if (p.id !== pid) err(pw, `champ id « ${p.id} » différent du nom de fichier`);
      if (!p.title || !p.summary) err(pw, 'titre ou résumé manquant');
      if (!STATUS.has(p.status)) err(pw, `statut invalide « ${p.status} »`);
      if (!p.updated || Number.isNaN(Date.parse(p.updated))) err(pw, 'date « updated » invalide');
      if (!Array.isArray(p.blocks)) { err(pw, 'blocs manquants'); continue; }
      for (const r of p.related ?? []) if (!pageSet.has(r)) err(pw, `procédure associée inconnue « ${r} »`);
      for (const s of p.sources ?? []) if (!sources[s]) err(pw, `source inconnue « ${s} »`);
      if (p.status !== 'missing' && !(p.sources ?? []).length) warn(pw, 'aucune source citée');

      p.blocks.forEach((b, i) => {
        const bw = `${pw} bloc ${i + 1} (${b.type})`;
        if (!BLOCK_TYPES.has(b.type)) return err(bw, 'type de bloc inconnu');
        if (b.source && !sources[b.source]) err(bw, `source inconnue « ${b.source} »`);
        for (const t of textsOf(b)) for (const l of inlineLinks(t)) if (!pageSet.has(l)) err(bw, `lien interne cassé vers « ${l} »`);
        if (b.type === 'specs' || b.type === 'torque') {
          b.items.forEach((it) => {
            if (!CONFIDENCE.has(it.confidence)) err(bw, `fiabilité invalide pour « ${it.label ?? it.fastener} »`);
            if (it.source && !sources[it.source]) err(bw, `source inconnue « ${it.source} »`);
            if (it.confidence !== 'missing' && !it.source) warn(bw, `valeur sans source : « ${it.label ?? it.fastener} »`);
          });
        }
        if (b.type === 'table') {
          b.rows.forEach((r, ri) => {
            if (r.length !== b.columns.length) err(bw, `ligne ${ri + 1} : ${r.length} cellules pour ${b.columns.length} colonnes`);
            r.forEach((c) => {
              if (typeof c === 'object') {
                if (c.confidence && !CONFIDENCE.has(c.confidence)) err(bw, 'fiabilité de cellule invalide');
                if (c.source && !sources[c.source]) err(bw, `source de cellule inconnue « ${c.source} »`);
              }
            });
          });
        }
        if (b.type === 'figure') {
          if (!['reconstruction', 'schematic', 'pending'].includes(b.kind)) err(bw, `nature d’illustration invalide « ${b.kind} »`);
          if (b.kind !== 'pending') {
            if (!b.src) err(bw, 'chemin d’illustration manquant');
            else if (!existsSync(join(dir, b.src))) err(bw, `illustration introuvable : ${b.src}`);
          }
        }
      });
    }
    let tipCount = 0;
    const tipsPath = join(dir, 'tips.json');
    if (existsSync(tipsPath)) {
      const t = readJson(tipsPath, `${v.path}/tips.json`);
      if (t && !Array.isArray(t.tips)) err(`${v.path}/tips.json`, 'champ « tips » manquant');
      const tipIds = new Set();
      for (const tip of t?.tips ?? []) {
        const tw = `${v.id} conseil ${tip.id ?? '?'}`;
        tipCount++;
        if (!tip.id || !ID_RE.test(tip.id)) err(tw, 'identifiant invalide (a-z, 0-9, -)');
        if (tipIds.has(tip.id)) err(tw, 'identifiant en double');
        tipIds.add(tip.id);
        if (!tip.text) err(tw, 'texte manquant');
        if (!tip.source) err(tw, 'source manquante : un conseil doit être sourcé');
        else if (!sources[tip.source]) err(tw, `source inconnue « ${tip.source} »`);
        if (tip.page && !pageSet.has(tip.page)) err(tw, `page inconnue « ${tip.page} »`);
        for (const l of inlineLinks(tip.text ?? '')) if (!pageSet.has(l)) err(tw, `lien interne cassé vers « ${l} »`);
      }
    }
    console.log(`• ${v.brand} ${v.model} ${v.chassis} : ${pageIds.length} pages, ${Object.keys(sources).length} sources, ${tipCount} conseils`);
  }
}

warnings.forEach((w) => console.warn(w));
if (errors.length) {
  errors.forEach((e) => console.error(e));
  console.error(`\n${errors.length} erreur(s) dans les données.`);
  process.exit(1);
}
console.log(`Données valides${warnings.length ? ` (${warnings.length} avertissement(s))` : ''}.`);
