import { loadStore, normalizeCode } from './data-store.mjs';
import { directEdges, learningPath } from './graph.mjs';
import { buildRoadmap } from './roadmap.mjs';
import {
  normalizeText,
  searchStandards,
  searchStandardTexts,
  searchTopics,
} from './search.mjs';
import { PACKAGE_VERSION } from './version.mjs';

function curriculumSummary(curriculum) {
  return {
    id: curriculum.id,
    subjectKorean: curriculum.subjectKorean,
    subject: curriculum.subject,
    standardCount: curriculum.standardCount,
    gradeBands: [...new Set(curriculum.standards.map((standard) => standard.gradeBand))].sort(),
    domains: [...new Set(curriculum.standards.map((standard) => standard.domainKorean))],
  };
}

function standardDetail(store, code) {
  const standard = store.standardsByCode.get(normalizeCode(code));
  if (!standard) return null;

  const linkedTopics = (store.topicsByStandardKey.get(standard.key) ?? []).map((topic) => ({
    id: topic.id,
    titleKorean: topic.titleKorean,
  }));
  return {
    ...standard,
    officialText: store.textsByCode.get(standard.code) ?? null,
    linkedTopics,
  };
}

function clusterList(store, { clusterId, subject, gradeBand } = {}) {
  if (clusterId) return store.clustersById.get(clusterId) ?? null;

  let candidates = store.clusters;
  if (subject) {
    const target = normalizeText(subject);
    candidates = candidates.filter(
      (cluster) =>
        normalizeText(cluster.subject) === target ||
        normalizeText(cluster.subjectKorean) === target
    );
  }
  if (gradeBand) candidates = candidates.filter((cluster) => cluster.gradeBand === gradeBand);

  return {
    total: candidates.length,
    results: candidates.map((cluster) => ({
      id: cluster.id,
      titleKorean: cluster.titleKorean,
      subjectKorean: cluster.subjectKorean,
      gradeBand: cluster.gradeBand,
      topicCount: cluster.topicCount,
    })),
  };
}

/**
 * Creates a synchronous, read-only API over the package's verified local data.
 * This is intended for server applications and build pipelines that should not
 * launch the stdio MCP transport as a child process.
 */
export function createLearningMap(options = {}) {
  const store = options.dataDir ? loadStore(options.dataDir) : loadStore();

  return Object.freeze({
    packageVersion: PACKAGE_VERSION,
    manifest: store.manifest,
    listCurricula: () => store.curricula.map(curriculumSummary),
    searchStandards: (args = {}) => searchStandards(store, args),
    searchStandardTexts: (args) => searchStandardTexts(store, args),
    getStandard: (code) => standardDetail(store, code),
    searchTopics: (args = {}) => searchTopics(store, args),
    getTopic: (topicId) => store.topicsById.get(topicId) ?? null,
    getPrerequisites: (
      topicId,
      { direction = 'prerequisites', depth = 1, strength } = {}
    ) => {
      if (!store.topicsById.has(topicId)) return null;
      if (depth === 'all') {
        return {
          topicId,
          direction,
          pathOrder: learningPath(store, topicId, { direction, strength }),
        };
      }
      return {
        topicId,
        direction,
        edges: directEdges(store, topicId, { direction, strength }),
      };
    },
    listClusters: (args = {}) => clusterList(store, args),
    getLearningRoadmap: (args) => buildRoadmap(store, args),
  });
}

export { PACKAGE_VERSION } from './version.mjs';
