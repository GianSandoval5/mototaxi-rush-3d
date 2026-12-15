import assert from 'node:assert/strict';
import {test} from 'node:test';
import {courseProgress,positionTrend,courseNotice,mapMarkers} from '../src/hud-logic.mjs';
function hudChecks(check){
 check(courseProgress(-5).percent===0);check(courseProgress(1500).remaining===0);check(courseProgress(NaN).distance===0);check(courseProgress(400).zone===1);check(courseProgress(800).zone===2);check(courseProgress(1001).remaining===199);check(courseProgress(600).percent===50);
 check(positionTrend(3,2)==='up');check(positionTrend(2,4)==='down');check(positionTrend(1,1)==='same');
 check(courseNotice(399,400)==='Entrando al Centro de Sechura');check(courseNotice(799,800)==='Camino a la costa');check(courseNotice(999,1000)==='¡Últimos 200 metros!');check(courseNotice(1200,0)==='');check(courseNotice(401,402)==='');
 const markers=mapMarkers({distance:600,x:0,rivals:[{distance:0,x:-3.6},{distance:1200,x:3.6},{distance:800,x:0}]});check(markers.length===4);check(markers[0].x===50&&markers[0].y===50);check(markers[1].x===32&&markers[1].y===92);check(Math.abs(markers[2].y-8)<1e-8&&markers[2].x===68);
}
test('competitive HUD logic',()=>hudChecks(v=>assert.ok(v)));
