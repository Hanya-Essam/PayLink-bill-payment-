export interface Command {
  readonly name: string;
  execute(): Promise<void>;
} 