declare module 'react-speech-kit' {
  export interface Voice {
    lang?: string;
    name: string;
    voiceURI: string;
    localService: boolean;
    default: boolean;
  }

  export interface SpeechSynthesisHook {
    speak: (text: string, options?: { voice?: Voice; rate?: number; pitch?: number; volume?: number }) => void;
    cancel: () => void;
    speaking: boolean;
    supported: boolean;
    voices: Voice[];
  }

  export function useSpeechSynthesis(): SpeechSynthesisHook;
}
