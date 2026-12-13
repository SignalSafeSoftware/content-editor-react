

import { cleanup } from '@testing-library/react';

import { afterEach, expect, it } from 'vitest';

import { BOOTSTRAP_BLOCK_TYPES } from "../../../../src/blocks/bootstrap/bootstrapRegistry";

import { bootstrapCanvasConfig } from "../../../../src/blocks/bootstrap/bootstrapCanvasConfig";

afterEach(cleanup);

it('registers every portable Bootstrap component without host registration copies',()=>{
 const renderer=()=>null;const config=bootstrapCanvasConfig(renderer);
 for(const type of BOOTSTRAP_BLOCK_TYPES.filter(type=>type!=='Row'&&type!=='Column'&&type!=='Image')) {
  expect(Object.hasOwn(config,type)).toBe(true);
 }
});
