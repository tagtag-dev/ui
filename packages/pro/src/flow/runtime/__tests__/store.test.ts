import { describe, expect, it } from "vite-plus/test";
import {
  archiveProcessDefinition,
  createProcessDefinition,
  flowSchemaChecksum,
  hashString,
  nextDefinitionVersion,
  publishProcessDefinition,
  stableStringify,
} from "../definition";
import {
  FlowStoreConflictError,
  InMemoryFlowDefinitionStore,
  InMemoryFlowInstanceStore,
  resolveProcessDefinition,
} from "../store";
import { startFlowInstance } from "../engine";
import type { FlowSchemaV1 } from "../../types";

function schema(): FlowSchemaV1 {
  return {
    version: 1,
    id: "leave",
    title: "请假流程",
    nodes: [
      { key: "s", type: "start", label: "开始", x: 0, y: 0 },
      {
        key: "a",
        type: "approval",
        label: "审批",
        x: 100,
        y: 0,
        assignees: [{ type: "user", value: "alice" }],
      },
      { key: "e", type: "end", label: "结束", x: 200, y: 0 },
    ],
    edges: [
      { key: "e1", from: "s", to: "a" },
      { key: "e2", from: "a", to: "e" },
    ],
  };
}

describe("流程定义", () => {
  it("稳定校验和与发布 / 归档状态流转", () => {
    const a = createProcessDefinition(schema(), { now: 10 });
    const b = createProcessDefinition(schema(), { now: 20 });
    expect(a.status).toBe("draft");
    expect(a.checksum).toBe(b.checksum);
    expect(a.checksum).toHaveLength(16);
    expect(flowSchemaChecksum({ ...schema(), title: "其他" })).not.toBe(a.checksum);
    expect(stableStringify({ b: 1, a: { d: 2, c: 3 } })).toBe('{"a":{"c":3,"d":2},"b":1}');
    expect(hashString("x")).toHaveLength(16);

    const published = publishProcessDefinition(a, 30);
    expect(published.status).toBe("published");
    expect(published.updatedAt).toBe(30);
    expect(archiveProcessDefinition(published, 40).status).toBe("archived");
    expect(() => publishProcessDefinition(archiveProcessDefinition(published, 40))).toThrow(
      "已归档",
    );
    expect(nextDefinitionVersion([1, 3, 2])).toBe(4);
    expect(nextDefinitionVersion([])).toBe(1);
    expect(publishProcessDefinition(published, 31).updatedAt).toBe(30);
    const archived = archiveProcessDefinition(published, 40);
    expect(archiveProcessDefinition(archived, 41).updatedAt).toBe(40);
  });

  it("定义缺省标题与 id、数组稳定序列化与非法版本号", () => {
    const schemaWithoutTitle = { ...schema(), title: undefined };
    const def = createProcessDefinition(schemaWithoutTitle, {});
    expect(def.id).toBe("leave");
    expect(def.version).toBe(1);
    expect(def).not.toHaveProperty("title");
    expect(stableStringify([1, undefined, { a: 1 }])).toBe('[1,,{"a":1}]');
    expect(stableStringify({ a: undefined, b: [2] })).toBe('{"b":[2]}');
    expect(nextDefinitionVersion([Number.NaN, -1, 2.9])).toBe(3);
  });
});

describe("流程存储", () => {
  it("定义存储：草稿可覆盖，已发布不可修改，可查询最新发布版本", () => {
    const store = new InMemoryFlowDefinitionStore();
    const draft = createProcessDefinition(schema(), { now: 10 });
    store.saveDefinition(draft);
    store.saveDefinition({ ...draft, title: "新标题" });
    expect(store.getDefinition("leave", 1)?.title).toBe("新标题");

    const publishedV1 = publishProcessDefinition(store.getDefinition("leave", 1)!, 20);
    store.saveDefinition(publishedV1);
    expect(() => store.saveDefinition({ ...publishedV1, updatedAt: 99 })).toThrow("已发布");
    expect(store.getPublishedDefinition("leave")?.version).toBe(1);

    const v2 = publishProcessDefinition(
      createProcessDefinition(schema(), { version: 2, now: 30 }),
      30,
    );
    store.saveDefinition(v2);
    expect(store.getPublishedDefinition("leave")?.version).toBe(2);
    expect(store.listVersions("leave").map((item) => item.version)).toEqual([1, 2]);
    expect(resolveProcessDefinition(store, "leave")?.version).toBe(2);
    expect(resolveProcessDefinition(store, "leave", 1)?.version).toBe(1);
    expect(store.getDefinition("missing", 1)).toBeUndefined();
    expect(store.getPublishedDefinition("missing")).toBeUndefined();
    expect(store.listDefinitions()).toHaveLength(2);

    const archived = archiveProcessDefinition(publishedV1, 50);
    const archivedStore = new InMemoryFlowDefinitionStore();
    archivedStore.saveDefinition(archived);
    expect(() => archivedStore.saveDefinition(archived)).toThrow("已归档");
  });

  it("实例存储：返回副本，乐观锁冲突抛出 FlowStoreConflictError", () => {
    const store = new InMemoryFlowInstanceStore();
    const instance = startFlowInstance(schema(), { id: "f1", now: 10 });
    const created = store.createInstance(instance);
    expect(created.revision).toBe(0);
    expect(() => store.createInstance(instance)).toThrow(FlowStoreConflictError);

    const saved = store.saveInstance({ ...created, updatedAt: 20 });
    expect(saved.revision).toBe(1);
    expect(store.getInstance("f1")?.updatedAt).toBe(20);

    expect(() => store.saveInstance(created, 0)).toThrow(FlowStoreConflictError);
    try {
      store.saveInstance(created, 0);
    } catch (error) {
      expect(error).toBeInstanceOf(FlowStoreConflictError);
      expect((error as FlowStoreConflictError).expectedRevision).toBe(0);
      expect((error as FlowStoreConflictError).actualRevision).toBe(1);
    }

    saved.tasks[0]!.label = "外部修改";
    expect(store.getInstance("f1")?.tasks[0]?.label).not.toBe("外部修改");
    expect(store.listInstances("leave")).toHaveLength(1);
    expect(store.listInstances("other")).toHaveLength(0);
    expect(store.listInstances()).toHaveLength(1);
    const fresh = store.saveInstance({ ...instance, id: "f2" });
    expect(fresh.revision).toBe(0);
    expect(store.deleteInstance("f1")).toBe(true);
    expect(store.deleteInstance("missing")).toBe(false);
    expect(store.getInstance("f1")).toBeUndefined();
  });
});
