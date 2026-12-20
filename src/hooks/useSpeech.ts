import { useCallback, useEffect, useRef, useState } from 'react';
import { PronunciationResult, scorePronunciation } from '../utils/speechUtils';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: {
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: ((e: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

function pickEnglishVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  return (
    voices.find((v) => v.lang === 'en-US') ??
    voices.find((v) => v.lang.startsWith('en-US')) ??
    voices.find((v) => v.lang.startsWith('en')) ??
    null
  );
}

export function useSpeechSynthesis() {
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [activeSegmentIdx, setActiveSegmentIdx] = useState<number>(-1);
  const [totalSegments, setTotalSegments] = useState<number>(0);
  const [rate, setRate] = useState<number>(1.0);
  const cancelledRef = useRef(false);

  const stop = useCallback(() => {
    cancelledRef.current = true;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingId(null);
    setActiveSegmentIdx(-1);
    setTotalSegments(0);
  }, []);

  const speakSingle = useCallback(
    (id: string, text: string, customRate?: number) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      if (speakingId === id) {
        stop();
        return;
      }
      stop();
      cancelledRef.current = false;
      const utt = new SpeechSynthesisUtterance(text);
      utt.lang = 'en-US';
      utt.rate = customRate ?? rate;
      const voice = pickEnglishVoice();
      if (voice) utt.voice = voice;

      setSpeakingId(id);
      setActiveSegmentIdx(0);
      setTotalSegments(1);

      utt.onend = () => {
        if (!cancelledRef.current) {
          setSpeakingId(null);
          setActiveSegmentIdx(-1);
          setTotalSegments(0);
        }
      };
      utt.onerror = () => {
        setSpeakingId(null);
        setActiveSegmentIdx(-1);
        setTotalSegments(0);
      };
      window.speechSynthesis.speak(utt);
    },
    [rate, speakingId, stop]
  );

  const speakSequence = useCallback(
    (id: string, segments: string[], customRate?: number) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      if (speakingId === id) {
        stop();
        return;
      }
      const cleanSegs = segments.map((s) => s.trim()).filter(Boolean);
      if (cleanSegs.length === 0) return;

      stop();
      cancelledRef.current = false;
      setSpeakingId(id);
      setTotalSegments(cleanSegs.length);
      const voice = pickEnglishVoice();
      const useRate = customRate ?? rate;

      const speakAt = (idx: number) => {
        if (cancelledRef.current || idx >= cleanSegs.length) {
          setSpeakingId(null);
          setActiveSegmentIdx(-1);
          setTotalSegments(0);
          return;
        }
        setActiveSegmentIdx(idx);
        const utt = new SpeechSynthesisUtterance(cleanSegs[idx]);
        utt.lang = 'en-US';
        utt.rate = useRate;
        if (voice) utt.voice = voice;
        utt.onend = () => speakAt(idx + 1);
        utt.onerror = () => {
          setSpeakingId(null);
          setActiveSegmentIdx(-1);
          setTotalSegments(0);
        };
        window.speechSynthesis.speak(utt);
      };

      speakAt(0);
    },
    [rate, speakingId, stop]
  );

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  return {
    speakingId,
    activeSegmentIdx,
    totalSegments,
    rate,
    setRate,
    speakSingle,
    speakSequence,
    stop,
  };
}

export function useSpeechCheck() {
  const supported = typeof window !== 'undefined' && getSpeechRecognitionCtor() !== null;
  const [listeningId, setListeningId] = useState<string | null>(null);
  const [results, setResults] = useState<Record<string, PronunciationResult>>({});
  const [errorMsg, setErrorMsg] = useState<Record<string, string>>({});
  const recRef = useRef<SpeechRecognitionLike | null>(null);

  const stopListening = useCallback(() => {
    if (recRef.current) {
      try {
        recRef.current.stop();
      } catch {
        // ignore
      }
      recRef.current = null;
    }
    setListeningId(null);
  }, []);

  const startCheck = useCallback(
    (id: string, expectedText: string) => {
      const Ctor = getSpeechRecognitionCtor();
      if (!Ctor) return;
      if (listeningId === id) {
        stopListening();
        return;
      }
      stopListening();
      setErrorMsg((prev) => ({ ...prev, [id]: '' }));

      try {
        const rec = new Ctor();
        rec.lang = 'en-US';
        rec.interimResults = false;
        rec.maxAlternatives = 1;
        recRef.current = rec;
        setListeningId(id);

        rec.onresult = (event) => {
          const transcript = event.results?.[0]?.[0]?.transcript ?? '';
          const scored = scorePronunciation(expectedText, transcript);
          setResults((prev) => ({ ...prev, [id]: scored }));
        };

        rec.onerror = (event) => {
          if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
            setErrorMsg((prev) => ({
              ...prev,
              [id]: 'Microphone permission denied. Please allow microphone access in your browser settings.',
            }));
          } else if (event.error === 'no-speech') {
            setErrorMsg((prev) => ({
              ...prev,
              [id]: 'No speech detected. Please try speaking closer to the microphone.',
            }));
          } else {
            setErrorMsg((prev) => ({
              ...prev,
              [id]: `Recognition error (${event.error}). Please try again.`,
            }));
          }
          setListeningId(null);
        };

        rec.onend = () => {
          setListeningId(null);
          recRef.current = null;
        };

        rec.start();
      } catch {
        setListeningId(null);
        setErrorMsg((prev) => ({
          ...prev,
          [id]: 'Could not start speech recognition. Please try again.',
        }));
      }
    },
    [listeningId, stopListening]
  );

  useEffect(() => {
    return () => {
      if (recRef.current) {
        try {
          recRef.current.abort();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  return { supported, listeningId, results, errorMsg, startCheck, stopListening };
}
