import { onBeforeUnmount, reactive, ref } from "vue";

export type UploadExecutor = (
  file: File,
  context: { onProgress: (percent: number) => void; signal: AbortSignal },
) => Promise<unknown>;

export interface UploadTask {
  id: number;
  file: File;
  status: "pending" | "uploading" | "success" | "error";
  progress: number;
  error?: string;
}

export interface UploadTaskEvents {
  start: (file: File) => void;
  progress: (file: File, percent: number) => void;
  success: (file: File, result: unknown) => void;
  error: (file: File, error: unknown) => void;
}

/**
 * 文件上传任务队列：维护进度、错误与重试，并在卸载时中止进行中的请求。
 *
 * <p>从 `FileUpload.vue` 拆出，组件只保留选择 / 裁剪 / 校验交互。
 */
export function useUploadTasks(options: {
  upload: () => UploadExecutor | undefined;
  autoUpload: () => boolean;
  events: UploadTaskEvents;
}) {
  const tasks = ref<UploadTask[]>([]);
  const controllers = new Map<number, AbortController>();
  let nextTaskId = 1;

  function syncTasks(files: File[]): void {
    const current = new Set(files);
    tasks.value = tasks.value.filter((task) => {
      if (current.has(task.file)) return true;
      controllers.get(task.id)?.abort();
      controllers.delete(task.id);
      return false;
    });

    if (!options.upload()) return;
    for (const file of files) {
      if (tasks.value.some((task) => task.file === file)) continue;
      const task: UploadTask = reactive({ id: nextTaskId++, file, status: "pending", progress: 0 });
      tasks.value.push(task);
      if (options.autoUpload()) void startUpload(task);
    }
  }

  async function startUpload(task: UploadTask): Promise<void> {
    const upload = options.upload();
    if (!upload) return;
    const controller = new AbortController();
    controllers.set(task.id, controller);
    task.status = "uploading";
    task.progress = 0;
    task.error = undefined;
    options.events.start(task.file);

    try {
      const result = await upload(task.file, {
        signal: controller.signal,
        onProgress: (percent) => {
          if (controller.signal.aborted) return;
          const safe = Number.isFinite(percent) ? percent : 0;
          const next = Math.max(0, Math.min(100, Math.round(safe)));
          task.progress = next;
          options.events.progress(task.file, next);
        },
      });
      if (controller.signal.aborted) return;
      task.progress = 100;
      task.status = "success";
      options.events.success(task.file, result);
    } catch (error) {
      if (controller.signal.aborted) return;
      task.status = "error";
      task.error = error instanceof Error ? error.message : String(error);
      options.events.error(task.file, error);
    } finally {
      if (controllers.get(task.id) === controller) controllers.delete(task.id);
    }
  }

  function retry(task: UploadTask): void {
    if (task.status !== "error" || !options.upload()) return;
    void startUpload(task);
  }

  function abortAll(): void {
    for (const controller of controllers.values()) controller.abort();
    controllers.clear();
  }

  onBeforeUnmount(abortAll);

  return { tasks, syncTasks, retry, abortAll };
}
