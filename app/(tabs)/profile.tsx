import { useFocusEffect } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { Alert, Pressable, Switch, View } from 'react-native';

import { Card } from '../../src/components/ui/Card';
import { Icon } from '../../src/components/ui/Icon';
import { Screen, ScreenHeader, SectionLabel } from '../../src/components/ui/Screen';
import { Tag } from '../../src/components/ui/Tag';
import { Text } from '../../src/components/ui/Text';
import { course, languages } from '../../src/content';
import { ACHIEVEMENTS } from '../../src/progress/achievements';
import { ledgerRepo } from '../../src/db/ledger';
import { requestReminderPermission } from '../../src/notifications/reminders';
import {
  reconcileLedger,
  repairFromLedger,
  type ReconciliationReport,
} from '../../src/progress/reconcile';
import { useProgress } from '../../src/state/ProgressProvider';
import { useTheme } from '../../src/theme/ThemeProvider';
import type { LanguageCode } from '../../src/types/content';

const GOAL_OPTIONS = [5, 10, 20, 30];
const REMINDER_TIMES = ['08:00', '12:00', '19:00', '21:00'];

/**
 * FSRS desired-retention presets. Higher retention means the scheduler brings
 * items back sooner, so the learner forgets less but reviews more — the core
 * trade-off the algorithm exposes, surfaced in plain language.
 */
const RETENTION_OPTIONS = [
  { value: 0.85, label: 'Relaxed', hint: 'Fewer reviews' },
  { value: 0.9, label: 'Balanced', hint: 'Recommended' },
  { value: 0.95, label: 'Thorough', hint: 'More reviews' },
];

export default function ProfileScreen() {
  const theme = useTheme();
  const { settings, updateSettings, xp, level, streak, achievements, resetProgress, refresh } =
    useProgress();
  const [busy, setBusy] = useState(false);
  const [sessionCount, setSessionCount] = useState(0);
  const [report, setReport] = useState<ReconciliationReport | null>(null);
  const [checking, setChecking] = useState(false);

  const loadLedger = useCallback(async () => {
    const [count, audit] = await Promise.all([ledgerRepo.count(), reconcileLedger()]);
    setSessionCount(count);
    setReport(audit);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadLedger();
    }, [loadLedger]),
  );

  const repair = async () => {
    setChecking(true);
    try {
      const repaired = await repairFromLedger();
      setReport(repaired);
      await refresh();
      Alert.alert(
        repaired.balanced ? 'Totals rebuilt' : 'Rebuild incomplete',
        repaired.balanced
          ? 'Your XP and daily stats were recomputed from the session record.'
          : 'Some figures still disagree with the session record.',
      );
    } finally {
      setChecking(false);
    }
  };

  const toggleReminder = async (enabled: boolean) => {
    if (!enabled) {
      await updateSettings({ reminderEnabled: false });
      return;
    }

    const granted = await requestReminderPermission().catch(() => false);
    if (!granted) {
      Alert.alert(
        'Notifications are off',
        'Enable notifications for Romance Lab in your device settings to get a daily reminder.',
      );
      return;
    }
    await updateSettings({ reminderEnabled: true });
  };

  const toggleLanguage = async (code: LanguageCode) => {
    const current = settings.comparisonLanguages;
    const next = current.includes(code)
      ? current.filter((language) => language !== code)
      : [...current, code];

    // Exercises need at least two languages to compare between.
    if (next.length < 2) {
      Alert.alert('Keep at least two', 'The course teaches by comparison, so two languages is the minimum.');
      return;
    }
    await updateSettings({ comparisonLanguages: next });
  };

  const confirmReset = () => {
    Alert.alert(
      'Reset all progress?',
      'This erases your XP, streak, review schedule and history. Course content is unaffected. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            setBusy(true);
            try {
              await resetProgress();
            } finally {
              setBusy(false);
            }
          },
        },
      ],
    );
  };

  return (
    <Screen scroll>
      <ScreenHeader title="Profile" />

      {/* Identity card */}
      <Card variant="raised" style={{ marginBottom: theme.spacing['3xl'] }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.lg }}>
          <View
            style={{
              width: 56,
              height: 56,
              borderRadius: theme.radius.pill,
              backgroundColor: theme.colors.primary,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text variant="h2" color="onPrimary">
              {level}
            </Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text variant="title">Level {level}</Text>
            <Text variant="small" color="secondary">
              {xp} XP · {streak.longest} day best streak
            </Text>
          </View>
        </View>

        <View style={{ flexDirection: 'row', gap: theme.spacing.sm, marginTop: theme.spacing.lg, flexWrap: 'wrap' }}>
          <Tag label={`${achievements.size} of ${ACHIEVEMENTS.length} badges`} icon="trophy" tone="accent" />
          {settings.startingCefr ? <Tag label={`Started at ${settings.startingCefr}`} tone="brand" /> : null}
        </View>
      </Card>

      {/* Daily goal */}
      <SectionLabel>Daily goal</SectionLabel>
      <Card style={{ marginBottom: theme.spacing['2xl'] }}>
        <Text variant="small" color="secondary" style={{ marginBottom: theme.spacing.lg }}>
          Exercises per day. Hitting this keeps your streak alive.
        </Text>
        <View style={{ flexDirection: 'row', gap: theme.spacing.sm }}>
          {GOAL_OPTIONS.map((goal) => {
            const selected = settings.dailyGoal === goal;
            return (
              <Pressable
                key={goal}
                testID={`goal-${goal}`}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                accessibilityLabel={`${goal} exercises per day`}
                onPress={() => updateSettings({ dailyGoal: goal })}
                style={{
                  flex: 1,
                  paddingVertical: theme.spacing.md,
                  borderRadius: theme.radius.sm,
                  borderWidth: selected ? 2 : 1,
                  borderColor: selected ? theme.colors.primary : theme.colors.border,
                  backgroundColor: selected ? theme.colors.primarySoft : theme.colors.surface,
                  alignItems: 'center',
                }}
              >
                <Text variant="smallStrong" color={selected ? 'brand' : 'secondary'}>
                  {goal}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </Card>

      {/* Review intensity */}
      <SectionLabel>Review intensity</SectionLabel>
      <Card style={{ marginBottom: theme.spacing['2xl'] }}>
        <Text variant="small" color="secondary" style={{ marginBottom: theme.spacing.lg }}>
          How much you want to remember when an item comes back around. Aiming higher schedules
          reviews sooner, so you forget less but practise more.
        </Text>
        <View style={{ flexDirection: 'row', gap: theme.spacing.sm }}>
          {RETENTION_OPTIONS.map((option) => {
            const selected = Math.abs(settings.desiredRetention - option.value) < 0.001;
            return (
              <Pressable
                key={option.value}
                testID={`retention-${option.value}`}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                accessibilityLabel={`${option.label}, ${Math.round(option.value * 100)} percent retention`}
                onPress={() => updateSettings({ desiredRetention: option.value })}
                style={{
                  flex: 1,
                  paddingVertical: theme.spacing.md,
                  borderRadius: theme.radius.sm,
                  borderWidth: selected ? 2 : 1,
                  borderColor: selected ? theme.colors.primary : theme.colors.border,
                  backgroundColor: selected ? theme.colors.primarySoft : theme.colors.surface,
                  alignItems: 'center',
                }}
              >
                <Text variant="smallStrong" color={selected ? 'brand' : 'secondary'}>
                  {option.label}
                </Text>
                <Text variant="caption" color="tertiary" style={{ marginTop: 2 }}>
                  {Math.round(option.value * 100)}%
                </Text>
              </Pressable>
            );
          })}
        </View>
        <Text variant="caption" color="tertiary" style={{ marginTop: theme.spacing.md }}>
          Changing this reschedules future reviews; it doesn’t erase what you’ve learned.
        </Text>
      </Card>

      {/* Reminder */}
      <SectionLabel>Reminder</SectionLabel>
      <Card style={{ marginBottom: theme.spacing['2xl'] }}>
        <SettingRow
          icon="bell"
          title="Daily reminder"
          subtitle="A local notification — nothing leaves your device."
          right={
            <Switch
              value={settings.reminderEnabled}
              onValueChange={toggleReminder}
              trackColor={{ true: theme.colors.primary, false: theme.colors.border }}
              thumbColor={theme.colors.surface}
            />
          }
        />

        {settings.reminderEnabled ? (
          <View style={{ flexDirection: 'row', gap: theme.spacing.sm, marginTop: theme.spacing.lg }}>
            {REMINDER_TIMES.map((time) => {
              const selected = settings.reminderTime === time;
              return (
                <Pressable
                  key={time}
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                  onPress={() => updateSettings({ reminderTime: time })}
                  style={{
                    flex: 1,
                    paddingVertical: theme.spacing.md,
                    borderRadius: theme.radius.sm,
                    borderWidth: selected ? 2 : 1,
                    borderColor: selected ? theme.colors.primary : theme.colors.border,
                    backgroundColor: selected ? theme.colors.primarySoft : theme.colors.surface,
                    alignItems: 'center',
                  }}
                >
                  <Text variant="caption" color={selected ? 'brand' : 'secondary'}>
                    {time}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ) : null}
      </Card>

      {/* Languages */}
      <SectionLabel>Languages in lessons</SectionLabel>
      <Card style={{ marginBottom: theme.spacing['2xl'] }}>
        <Text variant="small" color="secondary" style={{ marginBottom: theme.spacing.lg }}>
          {course.title} teaches by comparison. Turn one off to narrow the contrast.
        </Text>
        <View style={{ gap: theme.spacing.sm }}>
          {languages.map((language) => {
            const enabled = settings.comparisonLanguages.includes(language.code);
            return (
              <Pressable
                key={language.code}
                testID={`language-${language.code}`}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: enabled }}
                accessibilityLabel={language.name}
                onPress={() => toggleLanguage(language.code)}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: theme.spacing.md,
                  paddingVertical: theme.spacing.md,
                }}
              >
                <View
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: theme.radius.sm,
                    borderWidth: enabled ? 0 : 1.5,
                    borderColor: theme.colors.border,
                    backgroundColor: enabled ? theme.colors.primary : 'transparent',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {enabled ? <Icon name="check" size={14} color={theme.colors.onPrimary} /> : null}
                </View>
                <View style={{ flex: 1 }}>
                  <Text variant="small">{language.name}</Text>
                  <Text variant="caption" color="tertiary">
                    {language.endonym}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      </Card>

      {/* Feedback prefs */}
      <SectionLabel>Feedback</SectionLabel>
      <Card style={{ marginBottom: theme.spacing['2xl'], gap: theme.spacing.lg }}>
        <SettingRow
          icon="volume-2"
          title="Spoken prompts"
          subtitle="Listening exercises use your device's text-to-speech."
          right={
            <Switch
              value={settings.soundEnabled}
              onValueChange={(value) => updateSettings({ soundEnabled: value })}
              trackColor={{ true: theme.colors.primary, false: theme.colors.border }}
              thumbColor={theme.colors.surface}
            />
          }
        />
        <SettingRow
          icon="zap"
          title="Haptics"
          subtitle="A gentle tap when you answer."
          right={
            <Switch
              value={settings.hapticsEnabled}
              onValueChange={(value) => updateSettings({ hapticsEnabled: value })}
              trackColor={{ true: theme.colors.primary, false: theme.colors.border }}
              thumbColor={theme.colors.surface}
            />
          }
        />
      </Card>

      {/* Study record */}
      <SectionLabel>Study record</SectionLabel>
      <Card style={{ marginBottom: theme.spacing['2xl'] }}>
        <Text variant="small" color="secondary" style={{ marginBottom: theme.spacing.lg }}>
          Every finished lesson and review is written once to a session record. Your XP and daily
          stats are added up from it, so they can always be checked and rebuilt.
        </Text>

        <View style={{ flexDirection: 'row', gap: theme.spacing.xl }}>
          <View>
            <Text variant="h2">{sessionCount}</Text>
            <Text variant="caption" color="tertiary" style={{ marginTop: theme.spacing.xs }}>
              {sessionCount === 1 ? 'session' : 'sessions'} recorded
            </Text>
          </View>
          <View>
            <Text variant="h2">{report?.ledgerXp ?? 0}</Text>
            <Text variant="caption" color="tertiary" style={{ marginTop: theme.spacing.xs }}>
              XP from the record
            </Text>
          </View>
        </View>

        {report ? (
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: theme.spacing.sm,
              marginTop: theme.spacing.lg,
            }}
          >
            <Icon
              name={report.balanced ? 'circle-check' : 'triangle-alert'}
              size={16}
              color={report.balanced ? theme.colors.successText : theme.colors.errorText}
            />
            <Text variant="small" color={report.balanced ? 'success' : 'error'}>
              {report.balanced
                ? 'Totals match the session record'
                : `${report.discrepancies.length} figure${report.discrepancies.length === 1 ? '' : 's'} disagree`}
            </Text>
          </View>
        ) : null}

        {report && !report.balanced ? (
          <Pressable
            testID="repair-totals"
            accessibilityRole="button"
            disabled={checking}
            onPress={repair}
            style={({ pressed }) => ({
              flexDirection: 'row',
              alignItems: 'center',
              gap: theme.spacing.sm,
              marginTop: theme.spacing.lg,
              opacity: pressed || checking ? 0.6 : 1,
            })}
          >
            <Icon name="rotate-ccw" size={16} color={theme.colors.primary} />
            <Text variant="smallStrong" color="brand">
              Rebuild totals from the record
            </Text>
          </Pressable>
        ) : null}
      </Card>

      {/* Data */}
      <SectionLabel>Data</SectionLabel>
      <Card variant="muted" style={{ marginBottom: theme.spacing['2xl'] }}>
        <Text variant="small" color="secondary">
          Everything is stored on this device. There is no account and no sync, so the app works
          fully offline — and uninstalling it erases your progress.
        </Text>
        <Pressable
          testID="reset-progress"
          accessibilityRole="button"
          disabled={busy}
          onPress={confirmReset}
          style={({ pressed }) => ({
            flexDirection: 'row',
            alignItems: 'center',
            gap: theme.spacing.sm,
            marginTop: theme.spacing.lg,
            opacity: pressed || busy ? 0.6 : 1,
          })}
        >
          <Icon name="rotate-ccw" size={16} color={theme.colors.errorText} />
          <Text variant="smallStrong" color="error">
            Reset all progress
          </Text>
        </Pressable>
      </Card>

      <Text variant="caption" color="tertiary" align="center" style={{ marginTop: theme.spacing.lg }}>
        {course.title} · {course.unitCount} units · {course.sentenceCount} sentences
      </Text>
    </Screen>
  );
}

function SettingRow({
  icon,
  title,
  subtitle,
  right,
}: {
  icon: string;
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
}) {
  const theme = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.lg }}>
      <Icon name={icon} size={18} color={theme.colors.textSecondary} />
      <View style={{ flex: 1 }}>
        <Text variant="small">{title}</Text>
        {subtitle ? (
          <Text variant="caption" color="tertiary" style={{ marginTop: 2 }}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {right}
    </View>
  );
}
