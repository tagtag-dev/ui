import type { FlowInstance } from "./types";
import type { ProcessDefinition } from "./definition";

/** 乐观锁冲突：实例 revision 已被其他写入方推进。 */
export class FlowStoreConflictError extends Error {
  readonly instanceId: string;
  readonly expectedRevision: number;
  readonly actualRevision: number;

  constructor(instanceId: string, expectedRevision: number, actualRevision: number) {
    super(
      `流程实例 ${instanceId} 版本冲突：期望 revision ${expectedRevision}，实际 ${actualRevision}`,
    );
    this.name = "FlowStoreConflictError";
    this.instanceId = instanceId;
    this.expectedRevision = expectedRevision;
    this.actualRevision = actualRevision;
  }
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

export interface FlowDefinitionStore {
  saveDefinition(definition: ProcessDefinition): ProcessDefinition;
  getDefinition(id: string, version: number): ProcessDefinition | undefined;
  getPublishedDefinition(id: string): ProcessDefinition | undefined;
  listDefinitions(id?: string): ProcessDefinition[];
  listVersions(id: string): ProcessDefinition[];
}

export interface FlowInstanceStore {
  createInstance(instance: FlowInstance): FlowInstance;
  getInstance(id: string): FlowInstance | undefined;
  saveInstance(instance: FlowInstance, expectedRevision?: number): FlowInstance;
  listInstances(schemaId?: string): FlowInstance[];
  deleteInstance(id: string): boolean;
}

const definitionKey = (id: string, version: number): string => `${id}@${version}`;

/**
 * 内存流程定义存储：发布版本不可变，同一 id 可保留多个版本。
 */
export class InMemoryFlowDefinitionStore implements FlowDefinitionStore {
  private readonly definitions = new Map<string, ProcessDefinition>();

  saveDefinition(definition: ProcessDefinition): ProcessDefinition {
    const key = definitionKey(definition.id, definition.version);
    const existing = this.definitions.get(key);
    if (existing) {
      if (existing.status === "published") throw new Error("已发布的流程定义不可修改");
      if (existing.status === "archived") throw new Error("已归档的流程定义不可修改");
    }
    const stored = clone(definition);
    this.definitions.set(key, stored);
    return clone(stored);
  }

  getDefinition(id: string, version: number): ProcessDefinition | undefined {
    const definition = this.definitions.get(definitionKey(id, version));
    return definition ? clone(definition) : undefined;
  }

  getPublishedDefinition(id: string): ProcessDefinition | undefined {
    const versions = this.listVersions(id).filter((item) => item.status === "published");
    const latest = versions[versions.length - 1];
    return latest ? clone(latest) : undefined;
  }

  listDefinitions(id?: string): ProcessDefinition[] {
    const all = [...this.definitions.values()].map(clone);
    if (id !== undefined) return all.filter((item) => item.id === id);
    return all;
  }

  listVersions(id: string): ProcessDefinition[] {
    return this.listDefinitions(id).sort((a, b) => a.version - b.version);
  }
}

/**
 * 内存流程实例存储：每次写入校验 revision 并自增，防止并发覆盖。
 */
export class InMemoryFlowInstanceStore implements FlowInstanceStore {
  private readonly instances = new Map<string, FlowInstance>();

  createInstance(instance: FlowInstance): FlowInstance {
    if (this.instances.has(instance.id)) {
      throw new FlowStoreConflictError(instance.id, instance.revision, instance.revision);
    }
    const stored = clone(instance);
    this.instances.set(stored.id, stored);
    return clone(stored);
  }

  getInstance(id: string): FlowInstance | undefined {
    const instance = this.instances.get(id);
    return instance ? clone(instance) : undefined;
  }

  saveInstance(instance: FlowInstance, expectedRevision?: number): FlowInstance {
    const existing = this.instances.get(instance.id);
    const expected = expectedRevision ?? instance.revision;
    if (existing && existing.revision !== expected) {
      throw new FlowStoreConflictError(instance.id, expected, existing.revision);
    }
    const nextRevision = existing ? existing.revision + 1 : instance.revision;
    const stored = clone({ ...instance, revision: nextRevision });
    this.instances.set(stored.id, stored);
    return clone(stored);
  }

  listInstances(schemaId?: string): FlowInstance[] {
    const all = [...this.instances.values()].map(clone);
    if (schemaId === undefined) return all;
    return all.filter((item) => item.schemaId === schemaId);
  }

  deleteInstance(id: string): boolean {
    return this.instances.delete(id);
  }
}

/** 基于定义存储的便捷查询：取最新已发布版本或指定版本。 */
export function resolveProcessDefinition(
  store: FlowDefinitionStore,
  id: string,
  version?: number,
): ProcessDefinition | undefined {
  if (version !== undefined) return store.getDefinition(id, version);
  return store.getPublishedDefinition(id);
}
