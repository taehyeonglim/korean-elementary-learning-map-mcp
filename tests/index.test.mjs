import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createLearningMap, PACKAGE_VERSION } from '../src/index.mjs';
import { SERVER_INFO } from '../src/version.mjs';

const packageJson = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));

test('프로그램 API와 MCP 서버가 package.json 버전을 공유한다', () => {
  assert.equal(PACKAGE_VERSION, packageJson.version);
  assert.equal(SERVER_INFO.version, packageJson.version);
});

test('프로그램 API가 공식 원문과 연결 주제를 반환한다', () => {
  const map = createLearningMap();
  const standard = map.getStandard('2수01-01');

  assert.equal(map.listCurricula().length, 11);
  assert.equal(standard.code, '[2수01-01]');
  assert.ok(standard.officialText.includes('100까지의 수'));
  assert.ok(standard.linkedTopics.length >= 1);
});

test('프로그램 API가 성취기준 기반 주제와 선수관계를 조회한다', () => {
  const map = createLearningMap();
  const topics = map.searchTopics({ standardCode: '2수01-01' });
  const topic = map.getTopic(topics.results[0].id);
  const prerequisites = map.getPrerequisites('kr.mt.art.3-4.4mi0101.make');

  assert.ok(topics.total >= 1);
  assert.ok(topic.assessmentPrompt);
  assert.ok(prerequisites.edges.some((edge) => edge.relatedTopicId.endsWith('.understand')));
});
