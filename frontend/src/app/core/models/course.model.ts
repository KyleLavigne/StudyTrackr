/** Course metadata used to group tasks. */
export interface Course {
  readonly _id: string;
  readonly name: string;
  readonly code?: string;
  readonly color?: string;
}

/** Minimal payload for creating/updating a course record. */
export interface SaveCoursePayload {
  readonly name: string;
  readonly code?: string;
  readonly color?: string;
}
