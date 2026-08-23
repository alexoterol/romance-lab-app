/**
 * One-way transcode: the original Flutter/Dart content files -> bundled JSON.
 *
 * Run with `npm run content:build`. Re-run this only if you still author in
 * Dart; going forward the JSON in src/content/course.json is the source of
 * truth and this script is a historical importer.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseTopLevelConsts } from './dart-parser.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CONTENT_DIR = path.join(ROOT, 'lib', 'content');
const OUT_FILE = path.join(ROOT, 'src', 'content', 'course.json');

/** Material icon name (Flutter) -> lucide-react-native icon name. */
const ICON_MAP = {
  'Icons.menu_book_outlined': 'book-open',
  'Icons.palette_outlined': 'palette',
  'Icons.speed_outlined': 'gauge',
  'Icons.article_outlined': 'file-text',
  'Icons.people_outline': 'users',
  'Icons.bolt_outlined': 'zap',
  'Icons.explore_outlined': 'compass',
  'Icons.forum_outlined': 'messages-square',
  'Icons.loop_outlined': 'repeat',
  'Icons.history_outlined': 'history',
  'Icons.trending_up_outlined': 'trending-up',
  'Icons.history_edu_outlined': 'scroll-text',
  'Icons.update_outlined': 'calendar-clock',
  'Icons.link_outlined': 'link',
};

const LANGUAGES = [
  { code: 'es', name: 'Spanish', endonym: 'Español', speechLocale: 'es-ES' },
  { code: 'pt', name: 'Portuguese', endonym: 'Português', speechLocale: 'pt-PT' },
  { code: 'it', name: 'Italian', endonym: 'Italiano', speechLocale: 'it-IT' },
  { code: 'fr', name: 'French', endonym: 'Français', speechLocale: 'fr-FR' },
];

const LANG_CODES = LANGUAGES.map((l) => l.code);

function fail(message) {
  console.error(`\n  content build failed: ${message}\n`);
  process.exit(1);
}

/** Read every Dart file under lib/content and merge their top-level consts. */
function loadDartConsts() {
  if (!fs.existsSync(CONTENT_DIR)) {
    fail(`no Dart content at ${CONTENT_DIR}. If you have already migrated to JSON, you do not need this script.`);
  }

  const files = fs.readdirSync(CONTENT_DIR).filter((f) => f.endsWith('.dart'));
  const consts = {};

  for (const file of files) {
    const src = fs.readFileSync(path.join(CONTENT_DIR, file), 'utf8');
    let parsed;
    try {
      parsed = parseTopLevelConsts(src);
    } catch (err) {
      fail(`parsing ${file}: ${err.message}`);
    }
    for (const [key, value] of Object.entries(parsed)) {
      if (key in consts) fail(`duplicate top-level const '${key}' (second one in ${file})`);
      consts[key] = value;
    }
  }

  return consts;
}

function resolveRef(value, consts) {
  if (value && typeof value === 'object' && '__ref' in value) {
    const target = consts[value.__ref];
    if (target === undefined) fail(`unresolved reference '${value.__ref}'`);
    return target;
  }
  return value;
}

function expectCtor(node, ctor, where) {
  if (!node || typeof node !== 'object' || node.__ctor !== ctor) {
    fail(`expected ${ctor} at ${where}, got ${JSON.stringify(node)?.slice(0, 120)}`);
  }
}

/** Rough reading/practice estimate, in minutes, for one topic. */
function topicMinutes(topic) {
  return 1.5 + topic.examples.length * 0.5;
}

function buildSentence(node, where) {
  expectCtor(node, 'GlossedSentence', where);
  const { text, literalGloss, naturalGloss } = node;
  for (const [key, value] of Object.entries({ text, literalGloss, naturalGloss })) {
    if (typeof value !== 'string' || !value.trim()) fail(`${where}: missing ${key}`);
  }
  return { text, literalGloss, naturalGloss };
}

function main() {
  const consts = loadDartConsts();
  const chapters = consts.chapters;
  if (!Array.isArray(chapters)) fail("no top-level `chapters` list found in lib/content/chapters.dart");

  const seenTopicIds = new Set();
  const seenUnitIds = new Set();
  let totalTopics = 0;
  let totalExamples = 0;
  let totalSentences = 0;
  const cefrSeen = new Set();

  const units = chapters.map((chapterNode, unitIndex) => {
    expectCtor(chapterNode, 'Chapter', `chapters[${unitIndex}]`);

    const unitId = chapterNode.id;
    if (!unitId) fail(`chapters[${unitIndex}] has no id`);
    if (seenUnitIds.has(unitId)) fail(`duplicate unit id '${unitId}'`);
    seenUnitIds.add(unitId);

    const iconMember = chapterNode.icon?.__member;
    const icon = ICON_MAP[iconMember];
    if (!icon) fail(`unit ${unitId}: no lucide mapping for icon '${iconMember}'. Add one to ICON_MAP.`);

    const parts = resolveRef(chapterNode.parts, consts);
    if (!Array.isArray(parts) || parts.length === 0) fail(`unit ${unitId} has no lesson parts`);

    const unitCefr = new Set();
    let unitMinutes = 0;

    const lessons = parts.map((partNode, lessonIndex) => {
      expectCtor(partNode, 'LessonPart', `${unitId}.parts[${lessonIndex}]`);

      const lessonId = `${unitId}-l${lessonIndex + 1}`;
      const topicNodes = partNode.topics;
      if (!Array.isArray(topicNodes) || topicNodes.length === 0) {
        fail(`lesson ${lessonId} ('${partNode.title}') has no topics`);
      }

      const topics = topicNodes.map((topicNode, topicIndex) => {
        expectCtor(topicNode, 'GrammarTopic', `${lessonId}.topics[${topicIndex}]`);

        const topicId = topicNode.id;
        if (!topicId) fail(`${lessonId}.topics[${topicIndex}] has no id`);
        if (seenTopicIds.has(topicId)) fail(`duplicate topic id '${topicId}' (in ${lessonId})`);
        seenTopicIds.add(topicId);

        const exampleNodes = topicNode.examples ?? [];
        if (exampleNodes.length === 0) fail(`topic ${topicId} has no examples`);

        const examples = exampleNodes.map((exampleNode, exampleIndex) => {
          expectCtor(exampleNode, 'ExampleSet', `${topicId}.examples[${exampleIndex}]`);
          const sentences = {};
          for (const code of LANG_CODES) {
            sentences[code] = buildSentence(
              exampleNode[code],
              `${topicId}.examples[${exampleIndex}].${code}`,
            );
            totalSentences++;
          }
          totalExamples++;
          return { id: `${topicId}:${exampleIndex}`, index: exampleIndex, sentences };
        });

        unitCefr.add(topicNode.cefrLevel);
        cefrSeen.add(topicNode.cefrLevel);
        totalTopics++;

        return {
          id: topicId,
          unitId,
          lessonId,
          index: topicIndex,
          name: topicNode.name,
          cefrLevel: topicNode.cefrLevel,
          ruleSummary: topicNode.ruleSummary,
          watchOut: topicNode.watchOut ?? null,
          examples,
        };
      });

      const minutes = topics.reduce((sum, t) => sum + topicMinutes(t), 0);
      unitMinutes += minutes;

      return {
        id: lessonId,
        unitId,
        index: lessonIndex,
        title: partNode.title,
        estimatedMinutes: Math.max(1, Math.round(minutes)),
        topics,
      };
    });

    // The Dart `title` is just an ordinal ("Chapter 3"); the subtitle carries
    // the real name. Keep both so the UI can show "Chapter 3" as a label.
    return {
      id: unitId,
      index: unitIndex,
      label: chapterNode.title,
      title: chapterNode.subtitle,
      icon,
      // Derived from the lesson titles rather than invented, so re-running
      // this after a content edit keeps descriptions truthful.
      description: lessons.map((l) => l.title).join(' · '),
      cefrLevels: [...unitCefr].sort(),
      estimatedMinutes: Math.max(1, Math.round(unitMinutes)),
      lessonCount: lessons.length,
      topicCount: lessons.reduce((sum, l) => sum + l.topics.length, 0),
      lessons,
    };
  });

  const cefrOrder = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
  const sortedCefr = [...cefrSeen].sort((a, b) => cefrOrder.indexOf(a) - cefrOrder.indexOf(b));

  const course = {
    id: 'romance-lab-core',
    title: 'Romance Lab',
    subtitle: 'Four languages, side by side',
    description:
      'Spanish, Portuguese, Italian and French taught as one system. Every rule is ' +
      'shown in all four at once, so you learn the pattern and the places it stops ' +
      'transferring cleanly.',
    languages: LANGUAGES,
    cefrRange: sortedCefr.length > 1 ? `${sortedCefr[0]}–${sortedCefr[sortedCefr.length - 1]}` : sortedCefr[0],
    cefrLevels: sortedCefr,
    estimatedMinutes: units.reduce((sum, u) => sum + u.estimatedMinutes, 0),
    unitCount: units.length,
    lessonCount: units.reduce((sum, u) => sum + u.lessonCount, 0),
    topicCount: totalTopics,
    exampleCount: totalExamples,
    sentenceCount: totalSentences,
    units,
  };

  const payload = { schemaVersion: 1, course };

  fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
  fs.writeFileSync(OUT_FILE, JSON.stringify(payload, null, 2) + '\n', 'utf8');

  const sizeKb = (fs.statSync(OUT_FILE).size / 1024).toFixed(1);
  console.log(`  wrote ${path.relative(ROOT, OUT_FILE)} (${sizeKb} KB)`);
  console.log(`  units ${course.unitCount}  lessons ${course.lessonCount}  topics ${course.topicCount}`);
  console.log(`  examples ${totalExamples}  sentences ${totalSentences}  CEFR ${course.cefrRange}`);
}

main();
