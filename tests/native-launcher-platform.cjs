const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const source = fs.readFileSync(path.join(__dirname, "../arcade/native-launcher.js"), "utf8");
const html = fs.readFileSync(path.join(__dirname, "../arcade/index.html"), "utf8");
function fixture(protocol, hostname, userAgent) {
  const elements = {};
  for (const id of ["ryuPlay", "ryuLaunchStatus", "ryuLibraryStatus", "ryuHomeStatus", "ryuAndroidPlay"]) {
    const classes = new Set(id === "ryuAndroidPlay" ? ["hidden"] : []);
    elements[id] = {hidden: id === "ryuAndroidPlay", disabled: id === "ryuPlay",
      textContent: "", classList: {add: x => classes.add(x), remove: x => classes.delete(x)}, addEventListener() {}};
  }
  let requests = 0;
  vm.runInNewContext(source, {
    document: {getElementById: id => elements[id]},
    location: {protocol, hostname}, navigator: {userAgent},
    fetch: async () => {requests++; return {ok: false};}
  });
  return {elements, requests};
}
const android = fixture("https:", "foxey-cz.github.io", "Android");
assert.equal(android.elements.ryuAndroidPlay.hidden, false);
assert.equal(android.elements.ryuPlay.hidden, true);
assert.equal(android.requests, 0);
const desktop = fixture("https:", "foxey-cz.github.io", "Windows");
assert.equal(desktop.elements.ryuAndroidPlay.hidden, true);
assert.equal(desktop.elements.ryuPlay.disabled, true);
assert.equal(desktop.requests, 0);
const local = fixture("http:", "localhost", "Windows");
assert.equal(local.elements.ryuAndroidPlay.hidden, true);
assert.equal(local.requests, 1);
const insecure = fixture("http:", "example.com", "Android");
assert.equal(insecure.elements.ryuAndroidPlay.hidden, true);
assert.equal(insecure.requests, 0);
assert.ok(html.includes('href="intent://play/roads-yet-unknown#Intent;scheme=foxeyarcade-unified-dev;package=cz.foxey.arcade.unified.dev;end"'));
console.log("PASS native launcher platform isolation and fixed Android link");
