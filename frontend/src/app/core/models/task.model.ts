/** Enumerations kept literal for better type narrowing in templates. */
export type TaskStatus = 'pending' | 'in-progress' | 'completed';
export type TaskPriority = 'low' | 'medium' | 'high';

/** Canonical task document as returned from the API. */
export interface Task {
  readonly _id: string;
  readonly title: string;
  readonly description?: string;
  readonly course?: {
    readonly _id: string;
    readonly name: string;
  };
  readonly courseId?: string;
  readonly dueDate?: string;
  readonly priority: TaskPriority;
  readonly status: TaskStatus;
  readonly tags?: readonly string[];
  readonly estimatedMinutes?: number;
  readonly completedMinutes?: number;
}

/** Payload used for creates; editor reuses it for updates. */
export interface SaveTaskPayload {
  readonly title: string;
  readonly description?: string;
  readonly course?: string;
  readonly dueDate?: string | null;
  readonly priority: TaskPriority;
  readonly status: TaskStatus;
  readonly tags?: readonly string[];
  readonly estimatedMinutes?: number | null;
  readonly completedMinutes?: number | null;
}

/** UI-friendly status selector extends real statuses with an "open" alias. */
export type TaskStatusFilter = TaskStatus | 'open';

/** Query parameters accepted by the backend task listing endpoint. */
export interface TaskFilters {
  readonly search?: string;
  readonly course?: string;
  readonly status?: TaskStatusFilter;
  readonly priority?: TaskPriority;
  readonly from?: string;
  readonly to?: string;
}

export type UpdateTaskPayload = Partial<SaveTaskPayload>;
