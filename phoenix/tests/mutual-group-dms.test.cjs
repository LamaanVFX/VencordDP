const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, '../plugins/mutual-group-dms.js'), 'utf8');
test('local group records, large snowflakes, no matches, and account switch', async () => {
  const self = '123456789012345678', target = '234567890123456789';
  let render, switched, unloaded, copied = null, removed = false;
  const identity = [{json:'{"id":123456789012345678}'}];
  const rows = [
    {k:'00000000000000000000:00987654321098765432',json:'{"id":987654321098765432,"type":3,"name":"Test 123456789012345678","recipients":[{"id":234567890123456789,"username":"Friend"}]}'},
    {k:'00000000000000000000:00111111111111111111',json:'{"type":1,"recipient_ids":["234567890123456789"]}'},
    {k:'00000000000000000000:00222222222222222222',json:'{"type":3,"recipient_ids":["333333333333333333"]}'},
    {k:'00000000000000000000:00222222222222222223',json:'invalid'}
  ];
  const phoenix = {
    stores:{sql:async q=>q.includes('FROM meta')?identity:rows},
    ui:{addProfileTab:o=>{render=o.render;return ()=>{removed=true}},copy:s=>{copied=s},toast(){}},
    log:{warn(){throw Error('unexpected missing API')}},
    onAccountSwitch:f=>{switched=f},onUnload:f=>{unloaded=f}
  };
  vm.runInNewContext(source,{phoenix});
  const blocks=await render({userId:target,currentUserId:self});
  assert.equal(blocks.length,2);
  assert.equal(blocks[1].title,'Test 123456789012345678');
  blocks[1].actions[0].onPress();
  assert.equal(copied,'https://discord.com/channels/@me/987654321098765432');
  assert.match((await render({userId:'999999999999999999',currentUserId:self}))[0].text,/No mutual/);
  assert.match((await render({userId:self,currentUserId:self}))[0].text,/Choose another/);
  assert.match((await render({userId:target,currentUserId:target}))[0].text,/Account cache unavailable/);
  switched();copied=null;blocks[1].actions[0].onPress();assert.equal(copied,null);
  unloaded();assert.equal(removed,true);
});
