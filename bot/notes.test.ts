import assert from "node:assert/strict";
import { test } from "node:test";
import { discussionText, notes, type Source } from "./notes.ts";

const service = notes({ openai: "fixture", url: "https://db.invalid", key: "test" });
const channel = { guild_id: "10", channel_id: "20", title: "Discussion" };

test("discussion text keeps chronological human text and a parent-channel starter", () => {
  const message = (type: number, username: string, content: string, timestamp: string | number, bot = false) =>
    ({ type, author: { username, bot }, content, timestamp });
  const messages = [
    message(0, "Ana", "second", "2026-12-21T06:00:02.000+00:00"),
    message(21, "Bob", "**Thread Starter**", "2026-12-21T06:00:00.000+00:00"),
    message(0, "Bot", "ignored", "2026-12-21T06:00:03.000+00:00", true),
    message(19, "Bob", "system reply", "2026-12-21T06:00:03.000+00:00"),
    message(0, "Bob", "  ", "2026-12-21T06:00:04.000+00:00"),
    message(0, "Cyr", "first", "2026-12-21T06:00:01.000+00:00"),
  ];
  assert.equal(discussionText(messages), "Cyr: first\nAna: second");
  assert.equal(discussionText(messages, message(0, "Bob", "starter", 1)), "Bob: starter\nCyr: first\nAna: second");
  assert.equal(discussionText([]), "");
});

const thread: Source = { ...channel, kind: "thread" };
const chat = "https://api.openai.com/v1/chat/completions";

function completion(summary: string, actions: unknown[] = []) {
  return Response.json({ choices: [{ message: { content: JSON.stringify({ summary, actions }) } }] });
}

test("concurrent summaries share one extraction and cache hits replay only the Discord copy", async t => {
  const actions = [{ task: "Review", owner: "Ana", due: "after lunch" }, { task: "Publish", owner: "", due: "" }];
  const reads: URL[] = [];
  const writes: string[] = [];
  let extractions = 0;
  t.mock.method(globalThis, "fetch", async (url: URL | string, options: RequestInit) => {
    if (String(url) === chat) {
      extractions++;
      const body = JSON.parse(String(options.body));
      assert.equal(body.model, "gpt-6-luna");
      assert.equal(body.reasoning_effort, "low");
      assert.equal(body.store, false);
      assert.ok(body.max_completion_tokens > 0 && body.max_completion_tokens <= 2000);
      assert.equal(body.response_format.type, "json_schema");
      assert.equal(body.response_format.json_schema.strict, true);
      assert.equal(body.response_format.json_schema.schema.properties.actions.maxItems, 6);
      if (extractions === 1) assert.equal(body.messages[1].content, "raw text\nAna: agreed");
      return completion("Decision", actions);
    }
    if (options.method === "GET") {
      reads.push(new URL(url));
      const last = writes.at(-1);
      return Response.json(last ? [{ ...JSON.parse(last).note, summary: "Private edit", knowledge_actions: [{ task: "Secret" }] }] : []);
    }
    assert.equal(String(url), "https://db.invalid/rest/v1/rpc/save_discord_note");
    assert.equal(options.method, "POST");
    writes.push(String(options.body));
    return new Response(null, { status: 204 });
  });
  const text = " raw  text \n\n Ana: agreed ";
  const copy = "Decision\n- Review — Ana — due after lunch\n- Publish";
  assert.deepEqual(await Promise.all([service.publish(thread, text), service.publish(thread, text)]), [copy, copy]);
  assert.equal(reads.length, 1);
  assert.equal(reads[0].pathname, "/rest/v1/discord_notes");
  assert.equal(reads[0].searchParams.get("select"), "input_hash,discord_copy,title,project");
  assert.equal(reads[0].searchParams.get("id"), "eq.20");
  assert.equal(await notes({ openai: "fixture", url: "https://db.invalid", key: "test" }).publish(thread, text), copy);
  assert.equal(reads.length, 2);
  assert.equal(extractions, 1);
  assert.equal(writes.length, 1);
  assert.doesNotMatch(writes[0], /raw/);
  const { input_hash } = JSON.parse(writes[0]).note;
  assert.match(input_hash, /^[a-f0-9]{64}$/);
  assert.deepEqual(JSON.parse(writes[0]), {
    note: { ...thread, id: "20", project: "MRG", input_hash, summary: "Decision", discord_copy: copy }, items: actions,
  });
  await service.publish(thread, "edited");
  await service.publish({ ...thread, project: "MYSSP" }, "edited");
  await service.publish({ ...thread, title: "New", project: "MYSSP" }, "edited");
  assert.equal(extractions, 4);
  assert.equal(JSON.parse(writes[2]).note.project, "MYSSP");
});

test("voice sessions stay distinct; large inputs and Discord copies flag omissions and retain the ending", async t => {
  const ids: string[] = [];
  const inputs: string[] = [];
  t.mock.method(globalThis, "fetch", async (url: URL | string, options: RequestInit) => {
    const body = JSON.parse(String(options.body));
    if (String(url) === chat) {
      inputs.push(body.messages[1].content);
      return completion("🙂".repeat(1200), Array.from({ length: 7 }, (_, i) => ({ task: `Task ${i}`, owner: "", due: "" })));
    }
    ids.push(body.note.id);
    assert.equal(body.items.length, 6);
    assert.ok(body.note.discord_copy.length <= 1900);
    return new Response(null, { status: 204 });
  });
  for (const session of ["30", "31"]) {
    const copy = await service.publish({ ...channel, kind: "voice", session }, `Start${"🙂".repeat(8000)}End`);
    assert.match(copy, /omitted.*Task 5$/s);
    assert.ok(copy.length <= 1900);
    assert.doesNotMatch(copy, /\p{Surrogate}/u);
  }
  assert.deepEqual(ids, ["30", "31"]);
  assert.equal(inputs.length, 2);
  for (const input of inputs) {
    assert.ok(input.length <= 12000);
    assert.doesNotMatch(input, /\p{Surrogate}/u);
    assert.match(input, /^Start.*omitted.*End$/s);
  }
});

test("invalid extraction is not saved and the next attempt can retry", async t => {
  let attempts = 0;
  let saves = 0;
  t.mock.method(globalThis, "fetch", async (url: URL | string, options: RequestInit) => {
    if (options.method === "GET") return Response.json([]);
    if (String(url) === chat) return ++attempts === 1 ? completion("Decision", [{ task: "Review", due: 3 }]) : completion("Decision");
    saves++;
    return new Response(null, { status: 204 });
  });
  await assert.rejects(service.publish(thread, "text"), /Invalid action/);
  assert.equal(saves, 0);
  assert.equal(await service.publish(thread, "text"), "Decision");
  assert.equal(saves, 1);
});

test("empty input skips both services and sync failure preserves the Discord copy", async t => {
  const requests = t.mock.method(globalThis, "fetch", async (url: URL | string) =>
    String(url).startsWith("https://db.invalid/") ? new Response(null, { status: 403 }) :
      completion("Review on Friday"));
  await service.publish({ ...channel, kind: "thread" }, "  ");
  assert.equal(requests.mock.callCount(), 0);
  assert.match(await service.publish({ ...channel, kind: "thread" }, "text"), /sync failed.*Review on Friday/s);
});
