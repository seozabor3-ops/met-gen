export enum AppState {
  IDLE,
  LOADING,
  RESULTS,
  ERROR,
}

export interface Metadata {
  alt_text: string;
  title: string;
  caption: string;
  description: string;
}
