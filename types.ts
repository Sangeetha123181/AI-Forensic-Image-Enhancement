
export interface ImageInputState {
  file: File | null;
  preview: string | null;
  base64: string | null;
}

export interface GenerationResult {
  imageUrls: string[];
  confidence: number;
  outputStyle?: OutputStyle;
}

export type GenerationModel = 'gemini' | 'gan';

export type OutputStyle = 'photorealistic' | '3d_render';
