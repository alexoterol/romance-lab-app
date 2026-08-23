import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';

import { canSpeak, speak, stopSpeaking } from '../../audio/speech';
import type { Draft } from '../../exercises/grade';
import { useTheme } from '../../theme/ThemeProvider';
import type { ListeningExercise } from '../../types/exercise';
import { Icon } from '../ui/Icon';
import { Text } from '../ui/Text';
import { ChoiceList } from './ChoiceList';
import { ExerciseInstruction } from './ExercisePrompt';

export interface ListeningCardProps {
  exercise: ListeningExercise;
  draft: Draft;
  onDraftChange: (draft: Draft) => void;
  revealed: boolean;
  /** Disables playback in tests and when the learner has muted sound. */
  audioEnabled?: boolean;
}

export function ListeningCard({
  exercise,
  draft,
  onDraftChange,
  revealed,
  audioEnabled = true,
}: ListeningCardProps) {
  const theme = useTheme();
  const selectedId = draft.kind === 'choice' ? draft.choiceId : null;

  const [playing, setPlaying] = useState(false);
  const [unavailable, setUnavailable] = useState(false);

  const play = useCallback(() => {
    if (!audioEnabled) {
      setUnavailable(true);
      return;
    }
    setPlaying(true);
    speak(exercise.speech.text, exercise.speech.locale, {
      onDone: () => setPlaying(false),
      onError: () => {
        setPlaying(false);
        setUnavailable(true);
      },
    });
  }, [audioEnabled, exercise.speech.locale, exercise.speech.text]);

  useEffect(() => {
    let cancelled = false;

    if (!audioEnabled) {
      setUnavailable(true);
      return;
    }

    canSpeak(exercise.speech.locale).then((supported) => {
      if (cancelled) return;
      if (!supported) {
        setUnavailable(true);
        return;
      }
      play();
    });

    return () => {
      cancelled = true;
      stopSpeaking();
    };
  }, [audioEnabled, exercise.speech.locale, play]);

  return (
    <View testID="exercise-listening">
      <ExerciseInstruction>{exercise.instruction}</ExerciseInstruction>

      <Pressable
        testID="listening-play"
        accessibilityRole="button"
        accessibilityLabel={playing ? 'Stop audio' : 'Play audio'}
        onPress={() => {
          if (playing) {
            stopSpeaking();
            setPlaying(false);
          } else {
            play();
          }
        }}
        style={({ pressed }) => ({
          alignSelf: 'center',
          width: 96,
          height: 96,
          borderRadius: theme.radius.pill,
          backgroundColor: theme.colors.primarySoft,
          borderWidth: 1,
          borderColor: theme.colors.border,
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: theme.spacing.lg,
          opacity: pressed ? 0.8 : 1,
        })}
      >
        <Icon name={playing ? 'pause' : 'volume-2'} size={34} color={theme.colors.primary} />
      </Pressable>

      {unavailable ? (
        // No voice for this locale: fall back to the written sentence so the
        // exercise stays answerable rather than becoming a dead end.
        <View
          style={{
            backgroundColor: theme.colors.surfaceMuted,
            borderRadius: theme.radius.md,
            padding: theme.spacing.lg,
            marginBottom: theme.spacing.xl,
            gap: theme.spacing.xs,
          }}
        >
          <Text variant="captionStrong" color="tertiary">
            AUDIO UNAVAILABLE ON THIS DEVICE
          </Text>
          <Text variant="body">{exercise.transcript}</Text>
        </View>
      ) : (
        <Text
          variant="caption"
          color="tertiary"
          align="center"
          style={{ marginBottom: theme.spacing.xl }}
        >
          {revealed ? exercise.transcript : 'Tap to replay'}
        </Text>
      )}

      <ChoiceList
        choices={exercise.choices}
        selectedId={selectedId}
        answerId={exercise.answerId}
        revealed={revealed}
        onSelect={(choiceId) => onDraftChange({ kind: 'choice', choiceId })}
        testIDPrefix="listening-choice"
      />
    </View>
  );
}
