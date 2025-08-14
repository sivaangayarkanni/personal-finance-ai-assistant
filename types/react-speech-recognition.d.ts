declare module 'react-speech-recognition' {
  export interface SpeechRecognitionHook {
    transcript: string;
    listening: boolean;
    resetTranscript: () => void;
    browserSupportsSpeechRecognition: boolean;
  }

  export function useSpeechRecognition(): SpeechRecognitionHook;

  export interface SpeechRecognitionOptions {
    continuous?: boolean;
    language?: string;
  }

  export default class SpeechRecognition {
    static startListening(options?: SpeechRecognitionOptions): void;
    static stopListening(): void;
    static abortListening(): void;
  }
}
