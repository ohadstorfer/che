import Ionicons from '@expo/vector-icons/Ionicons';
import { createContext, useContext, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import type { QueueItem } from '@/lib/round';
import { clay, colors, font, press, radius } from '@/lib/theme';

// ---------------------------------------------------------------------------
// On a wrong answer: "My answer should be accepted" (learning-engine-spec
// §6.2) and "Explain my mistake" (§6.3). The screen playing the round decides what each one
// does by providing AnswerActions; without a provider, nothing shows.
// ---------------------------------------------------------------------------

export interface AnswerActions {
  report: (item: QueueItem, answer: string) => Promise<void>;
  /** The explanation, or null when there isn't one to give. */
  explain: (item: QueueItem, answer: string) => Promise<string | null>;
}

export const AnswerActionsContext = createContext<AnswerActions | null>(null);

/** Modes whose answer is something she built or typed, so it can be reported. */
const REPORTABLE = new Set([
  'sentence_build',
  'sentence_listen',
  'sentence_meaning_tiles',
  'sentence_gap_typed',
  'typing',
  'word_build',
]);

/**
 * The two halves of it, for the two places the result sheet has: the flag at
 * the end of its title, and the explanation under the answer. The flag only
 * opens the report — a bare icon says nothing of what it sends — and the line
 * it opens, "My answer should be accepted", is what sends it.
 */
export function useWrongAnswerActions(
  item: QueueItem | null,
  answer: string,
): { flag?: React.ReactNode; body?: React.ReactNode } | undefined {
  const actions = useContext(AnswerActionsContext);
  const [flagged, setFlagged] = useState(false);
  const [reported, setReported] = useState(false);
  const [why, setWhy] = useState<{ loading: boolean; text: string | null } | null>(null);

  if (!actions || !item || !answer.trim() || item.placementUnit) return undefined;
  const reportable = REPORTABLE.has(item.mode);

  const report = () => {
    if (reported) return;
    setReported(true);
    void actions.report(item, answer);
  };
  const explain = async () => {
    if (why) return;
    setWhy({ loading: true, text: null });
    const text = await actions.explain(item, answer);
    setWhy({ loading: false, text: text ?? "Couldn't explain this one right now." });
  };

  const flag = reportable ? (
    <Pressable
      onPress={() => setFlagged((f) => reported || !f)}
      hitSlop={6}
      accessibilityRole="button"
      accessibilityLabel="Report a problem with this answer"
      accessibilityState={{ expanded: flagged }}
      style={({ pressed }) => [styles.flag, { transform: [{ scale: pressed ? press.scale : 1 }] }, webPress]}>
      <Ionicons name={reported ? 'flag' : 'flag-outline'} size={20} color={colors.dangerInk} />
    </Pressable>
  ) : undefined;

  const body = (
    <View style={styles.wrap}>
      {flagged ? (
        <View style={styles.row}>
          <Chip
            icon={reported ? 'checkmark' : 'flag-outline'}
            label={reported ? 'Reported — thanks' : 'My answer should be accepted'}
            onPress={report}
            disabled={reported}
          />
        </View>
      ) : null}
      {why ? (
        <View style={styles.why}>
          {why.loading ? (
            <ActivityIndicator size="small" color={colors.dangerInk} />
          ) : (
            <Text style={styles.whyText}>
              {(why.text ?? '').split(/(\*[^*]+\*)/g).map((part, i) =>
                part.startsWith('*') && part.endsWith('*') ? (
                  <Text key={i} style={styles.whyEs}>
                    {part.slice(1, -1)}
                  </Text>
                ) : (
                  part
                ),
              )}
            </Text>
          )}
        </View>
      ) : (
        <Pressable
          onPress={explain}
          accessibilityRole="button"
          style={({ pressed }) => [styles.explain, { transform: [{ scale: pressed ? press.scale : 1 }] }, webPress]}>
          <Text style={styles.explainText}>Explain my mistake</Text>
        </Pressable>
      )}
    </View>
  );
  return { flag, body };
}

const webPress =
  Platform.OS === 'web'
    ? ({
        transitionProperty: 'transform',
        transitionDuration: `${press.duration}ms`,
        transitionTimingFunction: 'cubic-bezier(0.23, 1, 0.32, 1)',
      } as object)
    : null;

function Chip({
  icon,
  label,
  onPress,
  disabled,
}: {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!!disabled}
      hitSlop={6}
      style={({ pressed }) => [
        styles.chip,
        disabled && styles.chipDone,
        { transform: [{ scale: pressed && !disabled ? press.scale : 1 }] },
        webPress,
      ]}>
      <Ionicons name={icon} size={15} color={colors.dangerInk} />
      <Text style={styles.chipText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // No sticker round it: a way out for the few, beside a title for everyone.
  flag: { width: 40, height: 40, marginVertical: -4, alignItems: 'center', justifyContent: 'center' },
  explain: {
    minHeight: 48,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: radius.pill,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: clay.surface,
  },
  explainText: { ...font.display[800], fontSize: 16, color: colors.dangerInk },
  wrap: { gap: 10 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 44,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: radius.pill,
    backgroundColor: colors.chip,
    boxShadow: clay.surface,
  },
  chipDone: { opacity: 0.7 },
  chipText: { ...font.body[700], fontSize: 14, color: colors.dangerInk },
  why: {
    borderRadius: radius.md,
    backgroundColor: colors.chip,
    paddingHorizontal: 14,
    paddingVertical: 12,
    minHeight: 44,
    justifyContent: 'center',
  },
  whyText: { ...font.body[600], fontSize: 15, lineHeight: 21, color: colors.dangerInk },
  whyEs: { ...font.body[800], fontStyle: 'italic' },
});
