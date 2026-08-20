import {
  useRef,
  useState,
} from "react";

export function useAudioRecorder(
  onAudioChunk
) {
  const [isRecording, setIsRecording] =
    useState(false);

  const mediaRecorderRef =
    useRef(null);

  const streamRef =
    useRef(null);

  const startRecording =
    async () => {
      if (isRecording) {
        return;
      }

      try {
        const stream =
          await navigator.mediaDevices.getUserMedia(
            {
              audio: true,
            }
          );

        streamRef.current =
          stream;

        let mimeType =
          "audio/webm;codecs=opus";

        if (
          !MediaRecorder.isTypeSupported(
            mimeType
          )
        ) {
          mimeType =
            "audio/webm";
        }

        const recorder =
          new MediaRecorder(
            stream,
            {
              mimeType,
            }
          );

        mediaRecorderRef.current =
          recorder;

        recorder.ondataavailable =
          (event) => {
            if (
              event.data &&
              event.data.size > 0
            ) {
              onAudioChunk?.(
                event.data
              );
            }
          };

        recorder.onerror = (
          event
        ) => {
          console.error(
            "MediaRecorder error:",
            event.error
          );
        };

        recorder.onstart = () => {
          console.log(
            "Recording started"
          );

          setIsRecording(
            true
          );
        };

        recorder.onstop = () => {
          console.log(
            "Recording stopped"
          );

          setIsRecording(
            false
          );
        };

        recorder.start(500);
      } catch (error) {
        console.error(
          "Microphone permission error:",
          error
        );

        setIsRecording(
          false
        );

        throw error;
      }
    };

  const stopRecording =
    () => {
      const recorder =
        mediaRecorderRef.current;

      if (
        recorder &&
        recorder.state !==
          "inactive"
      ) {
        recorder.stop();
      }

      if (streamRef.current) {
        streamRef.current
          .getTracks()
          .forEach(
            (track) => {
              track.stop();
            }
          );
      }

      mediaRecorderRef.current =
        null;

      streamRef.current =
        null;

      setIsRecording(
        false
      );
    };

  return {
    isRecording,
    startRecording,
    stopRecording,
  };
}