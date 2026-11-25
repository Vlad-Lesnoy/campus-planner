import { useEffect, useState } from 'react';
import {
    Alert,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import {
    Gesture,
    GestureDetector,
} from 'react-native-gesture-handler';
import Animated, {
    Extrapolation,
    FadeIn,
    FadeInDown,
    FadeOut,
    LinearTransition,
    interpolate,
    runOnJS,
    useAnimatedStyle,
    useSharedValue,
    withSpring,
} from 'react-native-reanimated';

import type { Task } from '../../types/task';
import { useTheme } from '../../context/ThemeContext';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';
import { AppButton } from '../ui/AppButton';
import { isTaskOverdue } from '../../utils/task';

interface TaskCardProps {
    task: Task;
    onPress: () => void;
    onToggleStatus: () => void;
    onDelete: () => void;
}

const priorityLabels = {
    low: 'Низкий',
    medium: 'Средний',
    high: 'Высокий',
};

const SWIPE_ACTION_THRESHOLD = 110;
const MAX_SWIPE_DISTANCE = 140;

export function TaskCard({
                             task,
                             onPress,
                             onToggleStatus,
                             onDelete,
                         }: TaskCardProps) {
    const { theme } = useTheme();
    const palette = colors[theme];

    const [expanded, setExpanded] = useState(false);

    const completedProgress = useSharedValue(
        task.status === 'completed' ? 1 : 0,
    );

    const translateX = useSharedValue(0);

    const overdue = isTaskOverdue(task);

    useEffect(() => {
        completedProgress.value = withSpring(
            task.status === 'completed' ? 1 : 0,
            {
                damping: 14,
                stiffness: 160,
            },
        );
    }, [task.status, completedProgress]);

    const requestDelete = () => {
        Alert.alert(
            'Удаление задачи',
            `Вы действительно хотите удалить задачу «${task.title}»?`,
            [
                {
                    text: 'Отмена',
                    style: 'cancel',
                },
                {
                    text: 'Удалить',
                    style: 'destructive',
                    onPress: onDelete,
                },
            ],
        );
    };

    const panGesture = Gesture.Pan()
        .activeOffsetX([-12, 12])
        .failOffsetY([-10, 10])
        .onUpdate((event) => {
            translateX.value = Math.max(
                -MAX_SWIPE_DISTANCE,
                Math.min(MAX_SWIPE_DISTANCE, event.translationX),
            );
        })
        .onEnd(() => {
            if (translateX.value >= SWIPE_ACTION_THRESHOLD) {
                translateX.value = withSpring(0, {
                    damping: 18,
                    stiffness: 180,
                });

                runOnJS(onToggleStatus)();
            } else if (
                translateX.value <= -SWIPE_ACTION_THRESHOLD
            ) {
                translateX.value = withSpring(0, {
                    damping: 18,
                    stiffness: 180,
                });

                runOnJS(requestDelete)();
            } else {
                translateX.value = withSpring(0, {
                    damping: 16,
                    stiffness: 150,
                });
            }
        });

    const cardAnimatedStyle = useAnimatedStyle(() => ({
        transform: [{ translateX: translateX.value }],
    }));

    const completeBackgroundStyle = useAnimatedStyle(() => ({
        opacity: interpolate(
            translateX.value,
            [0, 40, SWIPE_ACTION_THRESHOLD],
            [0, 0.5, 1],
            Extrapolation.CLAMP,
        ),
    }));

    const deleteBackgroundStyle = useAnimatedStyle(() => ({
        opacity: interpolate(
            translateX.value,
            [-SWIPE_ACTION_THRESHOLD, -40, 0],
            [1, 0.5, 0],
            Extrapolation.CLAMP,
        ),
    }));

    const checkStyle = useAnimatedStyle(() => ({
        opacity: completedProgress.value,
        transform: [
            { scale: 0.7 + completedProgress.value * 0.3 },
        ],
    }));

    const titleStyle = useAnimatedStyle(() => ({
        opacity: 1 - completedProgress.value * 0.12,
    }));

    return (
        <View style={styles.swipeContainer}>
            <Animated.View
                pointerEvents="none"
                style={[
                    styles.swipeAction,
                    styles.completeAction,
                    { backgroundColor: palette.success },
                    completeBackgroundStyle,
                ]}
            >
                <Text style={styles.swipeActionText}>
                    ✓ Выполнить
                </Text>
            </Animated.View>

            <Animated.View
                pointerEvents="none"
                style={[
                    styles.swipeAction,
                    styles.deleteAction,
                    { backgroundColor: palette.danger },
                    deleteBackgroundStyle,
                ]}
            >
                <Text style={styles.swipeActionText}>
                    Удалить ×
                </Text>
            </Animated.View>

            <GestureDetector gesture={panGesture}>
                <Animated.View
                    entering={FadeInDown.springify().damping(16)}
                    exiting={FadeOut.duration(180)}
                    layout={LinearTransition.springify()}
                    style={[
                        styles.card,
                        cardAnimatedStyle,
                        {
                            backgroundColor: palette.surface,
                            borderColor: palette.border,
                            opacity:
                                task.status === 'completed' ? 0.9 : 1,
                        },
                    ]}
                >
                    <View style={styles.titleRow}>
                        <Animated.View
                            style={[
                                styles.checkMark,
                                {
                                    backgroundColor:
                                        task.status === 'completed'
                                            ? palette.success
                                            : 'transparent',
                                    borderColor:
                                        task.status === 'completed'
                                            ? palette.success
                                            : palette.border,
                                },
                            ]}
                        >
                            <Animated.Text
                                style={[styles.checkText, checkStyle]}
                            >
                                ✓
                            </Animated.Text>
                        </Animated.View>

                        <TouchableOpacity
                            accessibilityRole="button"
                            accessibilityLabel={`Открыть задачу ${task.title}`}
                            activeOpacity={0.75}
                            onPress={onPress}
                            style={styles.titleTouchArea}
                        >
                            <Animated.Text
                                style={[
                                    styles.title,
                                    titleStyle,
                                    {
                                        color: palette.text,
                                        textDecorationLine:
                                            task.status === 'completed'
                                                ? 'line-through'
                                                : 'none',
                                    },
                                ]}
                            >
                                {task.title}
                            </Animated.Text>
                        </TouchableOpacity>
                    </View>

                    <Text style={{ color: palette.secondaryText }}>
                        {task.status === 'completed'
                            ? '✓ Завершена'
                            : '● Активна'}
                    </Text>

                    <TouchableOpacity
                        accessibilityRole="button"
                        accessibilityLabel={
                            expanded
                                ? 'Скрыть подробности задачи'
                                : 'Показать подробности задачи'
                        }
                        onPress={() =>
                            setExpanded((value) => !value)
                        }
                        activeOpacity={0.7}
                        style={[
                            styles.expandButton,
                            { borderColor: palette.border },
                        ]}
                    >
                        <Text
                            style={{
                                color: palette.primary,
                                fontWeight: '600',
                            }}
                        >
                            {expanded
                                ? 'Скрыть подробности  −'
                                : 'Подробнее  +'}
                        </Text>
                    </TouchableOpacity>

                    {expanded ? (
                        <Animated.View
                            entering={FadeIn.duration(180)}
                            exiting={FadeOut.duration(140)}
                            layout={LinearTransition.duration(180)}
                            style={styles.details}
                        >
                            <Text
                                style={{ color: palette.secondaryText }}
                            >
                                Предмет: {task.subject}
                            </Text>

                            <Text
                                style={{ color: palette.secondaryText }}
                            >
                                Приоритет: {priorityLabels[task.priority]}
                            </Text>

                            {task.dueDate ? (
                                <Text
                                    style={{
                                        color: overdue
                                            ? palette.danger
                                            : palette.secondaryText,
                                    }}
                                >
                                    Срок: {task.dueDate}
                                    {overdue ? ' — просрочена' : ''}
                                </Text>
                            ) : null}

                            <Text
                                style={{ color: palette.secondaryText }}
                            >
                                Создана:{' '}
                                {new Date(
                                    task.createdAt,
                                ).toLocaleDateString()}
                            </Text>
                        </Animated.View>
                    ) : null}

                    <View style={styles.actions}>
                        <View style={styles.actionButton}>
                            <AppButton
                                title={
                                    task.status === 'completed'
                                        ? 'Вернуть'
                                        : 'Завершить'
                                }
                                variant="secondary"
                                onPress={onToggleStatus}
                            />
                        </View>

                        <View style={styles.actionButton}>
                            <AppButton
                                title="Удалить"
                                variant="secondary"
                                onPress={requestDelete}
                            />
                        </View>
                    </View>
                </Animated.View>
            </GestureDetector>
        </View>
    );
}

const styles = StyleSheet.create({
    swipeContainer: {
        position: 'relative',
        borderRadius: 12,
        overflow: 'hidden',
    },
    swipeAction: {
        position: 'absolute',
        top: 0,
        bottom: 0,
        width: '50%',
        justifyContent: 'center',
        paddingHorizontal: spacing.md,
    },
    completeAction: {
        left: 0,
        alignItems: 'flex-start',
    },
    deleteAction: {
        right: 0,
        alignItems: 'flex-end',
    },
    swipeActionText: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: '700',
    },
    card: {
        borderWidth: 1,
        borderRadius: 12,
        padding: spacing.md,
        gap: spacing.md,
        overflow: 'hidden',
    },
    titleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
    },
    checkMark: {
        width: 25,
        height: 25,
        borderWidth: 1.5,
        borderRadius: 13,
        alignItems: 'center',
        justifyContent: 'center',
    },
    checkText: {
        color: '#FFFFFF',
        fontSize: 15,
        fontWeight: '800',
    },
    titleTouchArea: {
        flex: 1,
    },
    title: {
        fontSize: 18,
        fontWeight: '700',
    },
    expandButton: {
        alignSelf: 'flex-start',
        borderWidth: 1,
        borderRadius: 8,
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.xs,
    },
    details: {
        gap: spacing.xs,
        paddingTop: spacing.xs,
    },
    actions: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: spacing.sm,
    },
    actionButton: {
        flexGrow: 1,
        flexBasis: 120,
    },
});