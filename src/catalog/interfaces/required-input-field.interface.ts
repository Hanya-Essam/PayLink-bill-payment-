export type RequiredInputFieldType = 'string' | 'number';

export interface RequiredInputField {
  name: string;
  label: string;
  type: RequiredInputFieldType;
  required: boolean;
}
