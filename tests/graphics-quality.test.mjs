import assert from 'node:assert/strict';
import {test} from 'node:test';
import {QUALITY,normalizeQuality,renderBudget,speedEffect,qualityStep} from '../src/graphics-quality.mjs';
function checks(check){check(normalizeQuality('x')==='medium');check(normalizeQuality('constructor')==='medium');check(renderBudget('low',3).pixelRatio===1);check(renderBudget('high',3).pixelRatio===1.8);check(renderBudget('high',1).pixelRatio===1);check(!renderBudget('low',2).shadows);check(renderBudget('medium',2).chunks<renderBudget('high',2).chunks);check(speedEffect(0,true)===0);check(speedEffect(32,true)===1);check(speedEffect(32,false)===.35);check(qualityStep('high',45)==='medium');check(qualityStep('medium',45)==='low');check(qualityStep('low',45)==='low');check(qualityStep('high',16)==='high');}
test('graphics budgets and visual effects',()=>checks(v=>assert.ok(v)));
