/* Offline SCADA storage. Each transaction is scoped to one controller model.
 * Web Locks arbitrate live tabs. The IDB token also fences queued writes after
 * a page is frozen or replaced. Without Web Locks a heartbeat grants takeover.
 */
(function (global) {
    "use strict";

    var DB = "clivet_scada_logger_v1", VERSION = 2;
    var stores = ["owners", "settings", "points", "bands", "sessions", "rows"];
    var db, model, hooks, token, releaseLock, heartbeat, generation = 0;
    var state = "loading", leaving = false, busy = false, group;
    var seenOwner, observedAt, pulse = 0, warned = false;

    function id() {
        var bytes = new Uint32Array(4);
        crypto.getRandomValues(bytes);
        return Array.from(bytes).map(function (n) { return n.toString(16).padStart(8, "0"); }).join("");
    }

    function status(next) {
        if (state === next) return;
        state = next;
        hooks.status(next);
    }

    function issue(key) {
        if (warned && key === "storageCorrupt") return;
        if (key === "storageCorrupt") warned = true;
        hooks.issue(key);
    }

    function degrade(err) {
        if (leaving || state === "memory" || state === "quota") return;
        clearInterval(heartbeat);
        status(err && err.name === "QuotaExceededError" ? "quota" : "memory");
        issue(state === "quota" ? "storageQuota" : "storageMemory");
    }

    function open() {
        return new Promise(function (resolve, reject) {
            var cancelled = false;
            var req = global.indexedDB.open(DB, VERSION);
            var timeout = setTimeout(function () { cancelled = true; reject(Error("timeout")); }, 10000);
            req.onupgradeneeded = function () {
                if (cancelled) { req.transaction.abort(); return; }
                var conn = req.result;
                // v1 csv_chunks has no manifest or reliable model id. Keep it
                // intact and make its groups separately exportable.
                stores.forEach(function (name) {
                    if (!conn.objectStoreNames.contains(name)) conn.createObjectStore(name);
                });
            };
            req.onblocked = function () { clearTimeout(timeout); cancelled = true; reject(Error("blocked")); };
            req.onerror = function () { clearTimeout(timeout); reject(req.error); };
            req.onsuccess = function () {
                clearTimeout(timeout);
                var conn = req.result;
                if (cancelled || leaving) { conn.close(); reject(Error("closed")); return; }
                conn.onversionchange = conn.onclose = function () {
                    conn.close();
                    if (db !== conn) return;
                    db = null;
                    release();
                    degrade(Error("closed"));
                };
                resolve(conn);
            };
        });
    }

    function transaction(names, mode, run, connection) {
        return new Promise(function (resolve, reject) {
            var conn = connection || db;
            if (!conn) { reject(Error("closed")); return; }
            var tx = conn.transaction(names, mode, { durability: mode === "readwrite" ? "strict" : "default" });
            var problem;
            tx.oncomplete = function () { resolve(true); };
            tx.onabort = function () { reject(problem || tx.error || Error("aborted")); };
            function fail(err) { problem = err; try { tx.abort(); } catch (_) {} }
            try { run(tx, fail); } catch (e) { fail(e); }
        });
    }

    function read(names, run) {
        if (db || leaving || (state !== "memory" && state !== "quota")) return transaction(names, "readonly", run);
        // After a version change, release the old connection immediately. A
        // subsequent export can still read intact stores in the newer schema.
        return new Promise(function (resolve, reject) {
            var req = global.indexedDB.open(DB);
            req.onupgradeneeded = function () { req.transaction.abort(); };
            req.onerror = function () { reject(req.error); };
            req.onsuccess = function () {
                var conn = req.result;
                var result = transaction(names, "readonly", run, conn);
                conn.close();
                result.then(resolve, reject);
            };
        });
    }

    function range(prefix, first, last) {
        return IDBKeyRange.bound([model].concat(prefix, first == null ? 0 : first),
            [model].concat(prefix, last == null ? Number.MAX_SAFE_INTEGER : last));
    }

    // Open the transaction in this task, including on pagehide. Do not chain
    // writes behind a timer or an earlier transaction's completion promise.
    function commit(ops, cleanup) {
        if (!ops.length || !db || leaving || (state !== "writer" && !(cleanup && state === "quota"))) return Promise.resolve(false);
        var epoch = generation, owner = token;
        var names = Array.from(new Set(["owners"].concat(ops.map(function (op) { return op[0]; }))));
        return transaction(names, "readwrite", function (tx, fail) {
            var guard = tx.objectStore("owners").get(model);
            guard.onsuccess = function () {
                // Do not advance a manifest after a preceding row write failed.
                if (!cleanup && (state === "quota" || state === "memory")) { fail(Error("offline")); return; }
                if (!guard.result || guard.result.token !== owner) { fail(Error("fenced")); return; }
                try {
                    ops.forEach(function (op) {
                        var store = tx.objectStore(op[0]);
                        if (op.length === 2) store.delete(op[1]);
                        else store.put(op[2], op[1]);
                    });
                } catch (err) { fail(err); }
            };
        }).catch(function (err) {
            if (epoch === generation && !leaving) {
                if (err.message === "fenced" && state === "writer") { release(); status("reader"); }
                else degrade(err);
            }
            return false;
        });
    }

    function write(ops) {
        if (!group) return commit(ops);
        group.push.apply(group, ops);
    }

    function removeSession(order, sessionId) {
        return commit([["sessions", [model, order]], ["rows", range([sessionId])]], true);
    }

    function sample(fn) {
        group = [];
        try { fn(); }
        finally {
            var ops = group;
            group = null;
            commit(ops);
        }
    }

    function claim(exclusive) {
        var granted = false;
        return transaction(["owners"], "readwrite", function (tx, fail) {
            var store = tx.objectStore("owners"), r = store.get(model);
            r.onsuccess = function () {
                var prev = r.result;
                if (!exclusive && prev && prev.token !== token) {
                    // Observe an unchanged beat with a monotonic clock. Moving
                    // the system clock must not expire another tab's lease.
                    var identity = prev.token + ":" + prev.pulse;
                    if (seenOwner !== identity) { seenOwner = identity; observedAt = performance.now(); }
                    if (performance.now() - observedAt < 10000) return;
                }
                granted = true;
                try { store.put({ token: token, pulse: ++pulse }, model); }
                catch (err) { fail(err); }
            };
        }).then(function () { return granted; });
    }

    function release() {
        if (releaseLock) releaseLock();
        releaseLock = null;
    }

    function tryLock() {
        if (!navigator.locks || !navigator.locks.request) return claim(false);
        var epoch = generation;
        return new Promise(function (resolve, reject) {
            navigator.locks.request("clivet-scada-" + model, { ifAvailable: true }, function (lock) {
                if (!lock || leaving || epoch !== generation) { resolve(false); return; }
                return new Promise(function (done) {
                    releaseLock = done;
                    claim(true).then(resolve, function (e) { release(); reject(e); });
                });
            }).catch(reject);
        });
    }

    async function checkOwner() {
        if (busy || leaving || !db) return;
        busy = true;
        var epoch = generation;
        try {
            if (state === "writer") {
                if (!releaseLock && !await claim(false)) status("reader");
                return;
            }
            var initial = state === "loading", owner = await tryLock();
            if (epoch !== generation || leaving) return;
            if (initial || owner) {
                await hooks.restore(owner, initial);
                if (epoch !== generation || leaving) return;
                status(owner ? "writer" : "reader");
                hooks.ready(owner, initial);
            } else await hooks.refresh();
        } catch (e) {
            if (epoch !== generation || leaving) return;
            if (initial && owner === undefined && db) {
                // A failed ownership write (e.g. quota) need not prevent reading
                // the last committed session. Never grant a persistent writer.
                try { await hooks.restore(true, true); } catch (_) {}
                if (epoch !== generation || leaving) return;
                degrade(e);
                hooks.ready(false, true);
            } else degrade(e);
        } finally { if (epoch === generation) busy = false; }
    }

    async function start() {
        var epoch = ++generation;
        leaving = busy = false;
        token = id();
        try {
            var connection = await open();
            if (epoch !== generation || leaving) { connection.close(); return; }
            db = connection;
            heartbeat = setInterval(checkOwner, 2300);
            await checkOwner();
        } catch (err) { if (epoch === generation) degrade(err); }
    }

    function hide() {
        if (leaving) return;
        hooks.hide();
        leaving = true;
        ++generation;
        clearInterval(heartbeat);
        if (db && state === "writer") {
            var owner = token;
            transaction(["owners"], "readwrite", function (tx) {
                var store = tx.objectStore("owners"), req = store.get(model);
                req.onsuccess = function () {
                    if (req.result && req.result.token === owner) store.delete(model);
                };
            }).catch(function () {});
        }
        release();
        if (db) { db.close(); db = null; }
    }

    function init(opts) {
        model = opts.model;
        hooks = opts;
        document.addEventListener("visibilitychange", function () {
            if (document.hidden && !leaving) hooks.flush();
            else if (!document.hidden && state === "reader") checkOwner();
        });
        global.addEventListener("pagehide", hide);
        global.addEventListener("pageshow", function (e) {
            if (!e.persisted || !leaving) return;
            leaving = false;
            if (state === "memory" || state === "quota") { hooks.status(state); return; }
            status("loading");
            start();
        });
        return start();
    }

    global.ClivetScadaJournal = Object.freeze({
        init: init, id: id, read: read, write: write, sample: sample, range: range, issue: issue,
        removeSession: removeSession,
        model: function () { return model; },
        has: function (name) { return !!db && db.objectStoreNames.contains(name); },
        state: function () { return state; },
        writable: function () { return !leaving && state !== "reader" && state !== "loading"; }
    });
})(window);
