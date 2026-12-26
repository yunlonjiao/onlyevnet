import test from 'node:test';
import assert from 'node:assert/strict';
import {auditExperimentBoundary} from '../scripts/check-experiment-boundary.mjs';

test('production source/builds do not import or contain unwired experiment prototypes',()=>{
  const audit=auditExperimentBoundary();
  assert.deepEqual(audit.violations,[]);
  assert.ok(audit.productionFileCount>100);
  assert.ok(audit.experiments.includes('experiments/media/asset-model-prototype.js'));
  assert.ok(audit.experiments.includes('experiments/media/image-thumbnail-prototype.js'));
  assert.ok(audit.experiments.includes('experiments/media/dedupe-prototype.js'));
  assert.ok(audit.experiments.includes('experiments/backend/stats-lowcost-prototype.js'));
});
