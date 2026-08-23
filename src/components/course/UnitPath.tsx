/**
 * The course map's winding lesson path.
 *
 * Nodes are laid out on a sine wave and joined by a smooth SVG curve. State
 * is carried by fill colour alone — locked, available, in progress, practiced,
 * mastered — rather than by stacking icons on top of icons.
 */

import React, { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { useTheme } from '../../theme/ThemeProvider';
import type { Lesson } from '../../types/content';
import type { MasteryLevel } from '../../types/progress';
import { Icon } from '../ui/Icon';
import { Text } from '../ui/Text';

const NODE_SIZE = 64;
const ROW_HEIGHT = 104;
/** How far nodes swing from centre, as a fraction of available width. */
const AMPLITUDE_RATIO = 0.26;
/** Radians advanced per node — a shallow serpentine, not a zigzag. */
const PHASE_STEP = 0.85;

export type NodeState = 'locked' | 'available' | MasteryLevel;

export interface PathNode {
  lesson: Lesson;
  state: NodeState;
  /** Marks the single "do this next" node. */
  isCurrent: boolean;
}

export interface UnitPathProps {
  nodes: PathNode[];
  /** Global node index, so the wave continues across unit sections. */
  phaseOffset: number;
  onSelect: (lesson: Lesson) => void;
}

export function UnitPath({ nodes, phaseOffset, onSelect }: UnitPathProps) {
  const theme = useTheme();
  const [width, setWidth] = useState(0);

  const height = nodes.length * ROW_HEIGHT;

  const points = useMemo(() => {
    if (width === 0) return [];
    const amplitude = width * AMPLITUDE_RATIO;
    const centerX = width / 2;
    return nodes.map((_, index) => ({
      x: centerX + Math.sin((index + phaseOffset) * PHASE_STEP) * amplitude,
      y: index * ROW_HEIGHT + ROW_HEIGHT / 2,
    }));
  }, [nodes, phaseOffset, width]);

  // One smooth cubic through the node centres.
  const pathData = useMemo(() => {
    if (points.length < 2) return '';
    const [first, ...rest] = points;
    if (!first) return '';
    let d = `M ${first.x} ${first.y}`;
    let previous = first;
    for (const point of rest) {
      const midY = (previous.y + point.y) / 2;
      d += ` C ${previous.x} ${midY}, ${point.x} ${midY}, ${point.x} ${point.y}`;
      previous = point;
    }
    return d;
  }, [points]);

  return (
    <View
      style={{ height, marginBottom: theme.spacing.lg }}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
    >
      {width > 0 && pathData ? (
        <Svg width={width} height={height} style={{ position: 'absolute', left: 0, top: 0 }}>
          <Path
            d={pathData}
            stroke={theme.colors.border}
            strokeWidth={3}
            strokeLinecap="round"
            fill="none"
          />
        </Svg>
      ) : null}

      {points.map((point, index) => {
        const node = nodes[index];
        if (!node) return null;
        return (
          <View
            key={node.lesson.id}
            style={{
              position: 'absolute',
              left: point.x - NODE_SIZE / 2,
              top: point.y - NODE_SIZE / 2,
              alignItems: 'center',
              width: NODE_SIZE,
            }}
          >
            <LessonNode node={node} onPress={() => onSelect(node.lesson)} />
          </View>
        );
      })}
    </View>
  );
}

function LessonNode({ node, onPress }: { node: PathNode; onPress: () => void }) {
  const theme = useTheme();
  const { lesson, state, isCurrent } = node;

  const styles: Record<NodeState, { fill: string; border: string; content: string }> = {
    locked: {
      fill: theme.colors.surfaceMuted,
      border: theme.colors.locked,
      content: theme.colors.textTertiary,
    },
    not_started: {
      fill: theme.colors.surface,
      border: theme.colors.primary,
      content: theme.colors.primary,
    },
    available: {
      fill: theme.colors.surface,
      border: theme.colors.primary,
      content: theme.colors.primary,
    },
    in_progress: {
      fill: theme.colors.accentSoft,
      border: theme.colors.accent,
      content: theme.colors.accent,
    },
    practiced: {
      fill: theme.colors.primary,
      border: theme.colors.primary,
      content: theme.colors.onPrimary,
    },
    mastered: {
      fill: theme.colors.success,
      border: theme.colors.success,
      content: theme.colors.onPrimary,
    },
  };

  const tone = styles[state];
  const locked = state === 'locked';

  return (
    <Pressable
      testID={`lesson-node-${lesson.id}`}
      accessibilityRole="button"
      accessibilityLabel={`${lesson.title}, ${state.replace('_', ' ')}`}
      accessibilityState={{ disabled: locked }}
      onPress={onPress}
      disabled={locked}
      style={({ pressed }) => ({
        alignItems: 'center',
        opacity: pressed ? 0.8 : 1,
      })}
    >
      <View
        style={{
          width: NODE_SIZE,
          height: NODE_SIZE,
          borderRadius: theme.radius.pill,
          backgroundColor: tone.fill,
          borderWidth: isCurrent ? 3 : 2,
          borderColor: tone.border,
          alignItems: 'center',
          justifyContent: 'center',
          // The "next up" node is the only place a shadow appears.
          ...(isCurrent ? theme.elevation.subtle : theme.elevation.none),
        }}
      >
        {locked ? (
          <Icon name="lock" size={20} color={tone.content} />
        ) : state === 'mastered' ? (
          <Icon name="check" size={26} color={tone.content} />
        ) : (
          <Text variant="title" style={{ color: tone.content }}>
            {lesson.index + 1}
          </Text>
        )}
      </View>
    </Pressable>
  );
}

export { NODE_SIZE, ROW_HEIGHT };
