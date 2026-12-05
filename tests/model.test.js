import test from 'node:test';import assert from 'node:assert/strict';import {create,step,blocked,target,STOPS} from '../src/model.js';
const tick=(s,input={},n=1)=>{for(let i=0;i<n;i++)step(s,input,.05);};
test('difficulty modes',()=>{assert.equal(create().time,180);assert.equal(create('easy').time,300);assert.equal(create('free').time,Infinity);});
test('drive acceleration and brake',()=>{let s=create();tick(s,{throttle:1},30);assert.ok(s.car.v>12);assert.ok(s.car.z<16);tick(s,{throttle:-1},10);assert.ok(s.car.v<10);});
test('collision grid',()=>{assert.equal(blocked(40,29),true);assert.equal(blocked(0,29),false);assert.equal(blocked(190,0),true);});
test('pickup requires low speed',()=>{let s=create(),p=target(s);Object.assign(s.car,p,{v:15});tick(s);assert.equal(s.job,null);Object.assign(s.car,p,{v:0});tick(s);assert.ok(s.job);});
test('complete delivery and reward',()=>{let s=create(),p=target(s);Object.assign(s.car,p,{v:0});tick(s);let d=STOPS[s.job.to],t=s.time;Object.assign(s.car,d,{v:0});tick(s);assert.equal(s.rides,1);assert.ok(s.cash>0);assert.ok(s.time>t);assert.equal(s.job,null);});
test('failed delivery resets job',()=>{let s=create(),p=target(s);Object.assign(s.car,p,{v:0});tick(s);s.job.remaining=.01;tick(s);assert.equal(s.job,null);assert.equal(s.cash,0);});
test('turbo cooldown',()=>{let s=create();s.car.v=12;tick(s,{boost:true,throttle:1});assert.ok(s.boost>0);let t=s.cooldown;tick(s,{boost:true},5);assert.ok(s.cooldown<t);});
test('timer ends and freezes',()=>{let s=create();s.time=.01;tick(s);assert.equal(s.phase,'ended');let z=s.car.z;tick(s,{throttle:1},40);assert.equal(s.car.z,z);});
test('traffic stays inside city',()=>{let s=create('free');tick(s,{},1500);assert.ok(s.traffic.every(t=>Math.abs(t.x)<=174&&Math.abs(t.z)<=174));});

test('R02 all 24 stops are on open roads',()=>{assert.equal(STOPS.length,24);assert.equal(new Set(STOPS.map(p=>p.name)).size,24);for(let p of STOPS)assert.equal(blocked(p.x,p.z),false,p.name);});
