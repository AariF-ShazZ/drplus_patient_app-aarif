import { requireOptionalNativeModule } from 'expo';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';

interface NativeSubscription {
  remove: () => void;
}

interface NativeSpeechResultEvent {
  readonly isFinal?: boolean;
  readonly results?: readonly { readonly transcript?: string }[];
}

interface NativeSpeechErrorEvent {
  readonly error?: string;
  readonly message?: string;
}

interface NativeSpeechModule {
  requestPermissionsAsync: () => Promise<{ readonly granted: boolean }>;
  start: (options: {
    readonly lang: string;
    readonly interimResults: boolean;
    readonly maxAlternatives: number;
    readonly continuous: boolean;
  }) => void;
  stop: () => void;
  abort: () => void;
  addListener: (eventName: string, listener: (event: unknown) => void) => NativeSubscription;
}

interface WebSpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: ((event: { readonly error?: string }) => void) | null;
  onresult:
    | ((event: {
        readonly results: ArrayLike<{
          readonly isFinal: boolean;
          readonly [index: number]: { readonly transcript?: string } | undefined;
        }>;
      }) => void)
    | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type WebSpeechCtor = new () => WebSpeechRecognitionInstance;

export type VoiceEngineMode = 'native' | 'web' | 'unavailable';

function getNativeSpeechModule(): NativeSpeechModule | null {
  if (Platform.OS === 'web') return null;
  try {
    return requireOptionalNativeModule<NativeSpeechModule>('ExpoSpeechRecognition');
  } catch {
    return null;
  }
}

function getWebSpeechCtor(): WebSpeechCtor | null {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: WebSpeechCtor;
    webkitSpeechRecognition?: WebSpeechCtor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

export interface UseVoiceSearchOptions {
  readonly language?: string;
  readonly onPartialResult?: (text: string) => void;
  readonly onFinalResult?: (text: string) => void;
}

export interface UseVoiceSearchResult {
  readonly engine: VoiceEngineMode;
  readonly isListening: boolean;
  readonly transcript: string;
  readonly errorMessage: string | null;
  readonly startListening: () => Promise<void>;
  readonly stopListening: () => void;
  readonly cancelListening: () => void;
}

/**
 * Cross-platform Voice-to-Text search hook:
 * - Android / iOS APK & Dev Build: uses native `ExpoSpeechRecognition` (`expo-speech-recognition`)
 * - Web: uses browser `SpeechRecognition` / `webkitSpeechRecognition`
 * - Expo Go: safely detects missing native module without crashing (`engine: 'unavailable'`)
 */
export function useVoiceSearch({
  language = 'en-IN',
  onPartialResult,
  onFinalResult,
}: UseVoiceSearchOptions = {}): UseVoiceSearchResult {
  const nativeModule = getNativeSpeechModule();
  const webCtor = getWebSpeechCtor();
  const engine: VoiceEngineMode = nativeModule ? 'native' : webCtor ? 'web' : 'unavailable';

  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const webRecRef = useRef<WebSpeechRecognitionInstance | null>(null);
  const latestTranscriptRef = useRef('');
  const cancelledRef = useRef(false);
  const finalDeliveredRef = useRef(false);

  const onPartialRef = useRef(onPartialResult);
  const onFinalRef = useRef(onFinalResult);
  useEffect(() => {
    onPartialRef.current = onPartialResult;
    onFinalRef.current = onFinalResult;
  }, [onFinalResult, onPartialResult]);

  // Attach native listeners only when the native speech module exists (APK / Dev Build).
  useEffect(() => {
    if (!nativeModule) return undefined;

    const subs: NativeSubscription[] = [
      nativeModule.addListener('start', () => {
        setIsListening(true);
        setErrorMessage(null);
      }),
      nativeModule.addListener('result', (raw) => {
        const event = raw as NativeSpeechResultEvent;
        const spoken = event.results?.[0]?.transcript?.trim() ?? '';
        if (!spoken) return;

        latestTranscriptRef.current = spoken;
        setTranscript(spoken);
        onPartialRef.current?.(spoken);

        if (event.isFinal && !cancelledRef.current && !finalDeliveredRef.current) {
          finalDeliveredRef.current = true;
          onFinalRef.current?.(spoken);
        }
      }),
      nativeModule.addListener('end', () => {
        setIsListening(false);
        const finalText = latestTranscriptRef.current.trim();
        if (!cancelledRef.current && !finalDeliveredRef.current && finalText !== '') {
          finalDeliveredRef.current = true;
          onFinalRef.current?.(finalText);
        }
      }),
      nativeModule.addListener('error', (raw) => {
        const event = raw as NativeSpeechErrorEvent;
        setIsListening(false);
        if (cancelledRef.current) return;
        if (event.error === 'no-speech') {
          setErrorMessage("Didn't catch that. Tap the mic and try speaking again.");
        } else if (event.error === 'not-allowed') {
          setErrorMessage('Microphone permission denied. Please enable it in device settings.');
        } else {
          setErrorMessage(event.message || 'Voice recognition failed. Please try again.');
        }
      }),
    ];

    return () => {
      for (const sub of subs) {
        sub.remove();
      }
    };
  }, [nativeModule]);

  const startListening = useCallback(async () => {
    cancelledRef.current = false;
    finalDeliveredRef.current = false;
    latestTranscriptRef.current = '';
    setTranscript('');
    setErrorMessage(null);

    if (nativeModule) {
      try {
        const perm = await nativeModule.requestPermissionsAsync();
        if (!perm.granted) {
          setErrorMessage('Please allow microphone & speech permission to search by voice.');
          return;
        }
        nativeModule.start({
          lang: language,
          interimResults: true,
          maxAlternatives: 1,
          continuous: false,
        });
      } catch {
        setErrorMessage('Could not start voice recognition on this device.');
      }
      return;
    }

    if (webCtor) {
      try {
        const recognition = new webCtor();
        webRecRef.current = recognition;
        recognition.lang = language;
        recognition.interimResults = true;
        recognition.continuous = false;
        recognition.maxAlternatives = 1;

        recognition.onstart = () => {
          setIsListening(true);
          setErrorMessage(null);
        };

        recognition.onresult = (event) => {
          let combined = '';
          let isFinal = false;
          for (let i = 0; i < event.results.length; i += 1) {
            const entry = event.results[i];
            const piece = entry?.[0]?.transcript ?? '';
            combined += piece;
            if (entry?.isFinal) isFinal = true;
          }
          const cleaned = combined.trim();
          if (!cleaned) return;
          latestTranscriptRef.current = cleaned;
          setTranscript(cleaned);
          onPartialRef.current?.(cleaned);
          if (isFinal && !cancelledRef.current && !finalDeliveredRef.current) {
            finalDeliveredRef.current = true;
            onFinalRef.current?.(cleaned);
          }
        };

        recognition.onerror = (event) => {
          setIsListening(false);
          if (cancelledRef.current) return;
          if (event.error === 'not-allowed') {
            setErrorMessage('Microphone permission denied in browser.');
          } else if (event.error === 'no-speech') {
            setErrorMessage("Didn't hear anything. Please speak clearly and try again.");
          } else {
            setErrorMessage('Could not capture voice. Please try again.');
          }
        };

        recognition.onend = () => {
          setIsListening(false);
          const finalText = latestTranscriptRef.current.trim();
          if (!cancelledRef.current && !finalDeliveredRef.current && finalText !== '') {
            finalDeliveredRef.current = true;
            onFinalRef.current?.(finalText);
          }
        };

        recognition.start();
      } catch {
        setErrorMessage('Browser voice search could not be started.');
      }
      return;
    }

    setErrorMessage(
      'Live native voice mic runs in the Doctor Plus APK / Development Build. In Expo Go, tap a quick voice suggestion below or use your keyboard mic.',
    );
  }, [language, nativeModule, webCtor]);

  const stopListening = useCallback(() => {
    if (nativeModule) {
      try {
        nativeModule.stop();
      } catch {
        setIsListening(false);
      }
      return;
    }
    if (webRecRef.current) {
      try {
        webRecRef.current.stop();
      } catch {
        setIsListening(false);
      }
    }
  }, [nativeModule]);

  const cancelListening = useCallback(() => {
    cancelledRef.current = true;
    setIsListening(false);
    if (nativeModule) {
      try {
        nativeModule.abort();
      } catch {
        // Ignore if already stopped.
      }
    }
    if (webRecRef.current) {
      try {
        webRecRef.current.abort();
      } catch {
        // Ignore if already stopped.
      }
      webRecRef.current = null;
    }
  }, [nativeModule]);

  return {
    engine,
    isListening,
    transcript,
    errorMessage,
    startListening,
    stopListening,
    cancelListening,
  };
}
