import {
    ActivityIndicator,
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import type { Task } from '../../types/task';

import { useTheme } from '../../context/ThemeContext';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';

import {
    getPriorityTaskLabel,
    getPriorityTaskSummary,
} from '../../utils/priorityTasks';

interface PriorityTasksPanelProps {
    tasks: Task[];
    isLoading: boolean;
    onTaskPress: (task: Task) => void;
}

export function PriorityTasksPanel({
                                       tasks,
                                       isLoading,
                                       onTaskPress,
                                   }: PriorityTasksPanelProps) {
    const { theme } = useTheme();
    const palette = colors[theme];

    const summary = getPriorityTaskSummary(tasks);

    const warningColor =
        theme === 'dark' ? '#FBBF24' : '#D97706';

    return (
        <View
            style={[
                styles.container,
                {
                    backgroundColor: palette.surface,
                    borderColor: palette.border,
                },
            ]}
        >
            <View style={styles.header}>
                <View style={styles.headerText}>
                    <Text
                        style={[
                            styles.title,
                            { color: palette.text },
                        ]}
                    >
                        На что обратить внимание
                    </Text>

                    <Text
                        style={[
                            styles.subtitle,
                            { color: palette.secondaryText },
                        ]}
                    >
                        Задачи, требующие внимания
                    </Text>
                </View>

                <Text
                    style={[
                        styles.total,
                        { color: palette.primary },
                    ]}
                >
                    {summary.tasks.length}
                </Text>
            </View>

            <View style={styles.statistics}>
                <View style={styles.statistic}>
                    <Text
                        style={[
                            styles.statisticNumber,
                            { color: palette.danger },
                        ]}
                    >
                        {summary.overdueCount}
                    </Text>

                    <Text
                        style={[
                            styles.statisticLabel,
                            { color: palette.secondaryText },
                        ]}
                    >
                        Просрочено
                    </Text>
                </View>

                <View style={styles.statistic}>
                    <Text
                        style={[
                            styles.statisticNumber,
                            { color: warningColor },
                        ]}
                    >
                        {summary.dueSoonCount}
                    </Text>

                    <Text
                        style={[
                            styles.statisticLabel,
                            { color: palette.secondaryText },
                        ]}
                    >
                        Скоро срок
                    </Text>
                </View>

                <View style={styles.statistic}>
                    <Text
                        style={[
                            styles.statisticNumber,
                            { color: palette.primary },
                        ]}
                    >
                        {summary.highPriorityCount}
                    </Text>

                    <Text
                        style={[
                            styles.statisticLabel,
                            { color: palette.secondaryText },
                        ]}
                    >
                        Высокий приоритет
                    </Text>
                </View>
            </View>

            {isLoading ? (
                <View style={styles.emptyContainer}>
                    <ActivityIndicator size="small" color={palette.primary} />
                    <Text style={[styles.emptyText, { color: palette.secondaryText }]}>
                        Загружаем приоритетные задачи...
                    </Text>
                </View>
            ) : summary.tasks.length === 0 ? (
                <View style={styles.empty}>
                    <Text style={styles.emptyIcon}>🎉</Text>

                    <Text
                        style={[
                            styles.emptyTitle,
                            { color: palette.text },
                        ]}
                    >
                        Сейчас нет задач, требующих внимания
                    </Text>

                    <Text
                        style={[
                            styles.emptyDescription,
                            { color: palette.secondaryText },
                        ]}
                    >
                        Все задачи под контролем!
                    </Text>
                </View>
            ) : (
                <View style={styles.taskList}>
                    {summary.tasks.map((task) => {
                        const label = getPriorityTaskLabel(task);

                        const labelColor =
                            label === 'Просрочено'
                                ? palette.danger
                                : label === 'Скоро срок'
                                    ? warningColor
                                    : palette.primary;

                        return (
                            <Pressable
                                key={task.id}
                                accessibilityRole="button"
                                accessibilityLabel={
                                    `Открыть задачу ${task.title}`
                                }
                                onPress={() => onTaskPress(task)}
                                style={[
                                    styles.task,
                                    {
                                        borderColor: palette.border,
                                    },
                                ]}
                            >
                                <View style={styles.taskContent}>
                                    <Text
                                        style={[
                                            styles.taskTitle,
                                            { color: palette.text },
                                        ]}
                                        numberOfLines={2}
                                    >
                                        {task.title}
                                    </Text>

                                    <Text
                                        style={[
                                            styles.subject,
                                            {
                                                color: palette.secondaryText,
                                            },
                                        ]}
                                    >
                                        {task.subject}
                                    </Text>

                                    {task.dueDate ? (
                                        <Text
                                            style={[
                                                styles.dueDate,
                                                {
                                                    color: palette.secondaryText,
                                                },
                                            ]}
                                        >
                                            Срок: {task.dueDate.slice(0, 10)}
                                        </Text>
                                    ) : null}
                                </View>

                                <Text
                                    style={[
                                        styles.taskLabel,
                                        { color: labelColor },
                                    ]}
                                >
                                    {label}
                                </Text>
                            </Pressable>
                        );
                    })}
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        borderWidth: 1,
        borderRadius: 16,
        padding: spacing.md,
        gap: spacing.md,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    headerText: {
        flex: 1,
        gap: 4,
    },
    title: {
        fontSize: 18,
        fontWeight: '700',
    },
    subtitle: {
        fontSize: 12,
    },
    total: {
        fontSize: 24,
        fontWeight: '700',
    },
    statistics: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: spacing.sm,
    },
    statistic: {
        flex: 1,
        alignItems: 'center',
        gap: 4,
    },
    statisticNumber: {
        fontSize: 22,
        fontWeight: '700',
    },
    statisticLabel: {
        fontSize: 11,
        textAlign: 'center',
    },
    taskList: {
        gap: spacing.sm,
    },
    task: {
        borderWidth: 1,
        borderRadius: 10,
        padding: spacing.sm,
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
    },
    taskContent: {
        flex: 1,
        gap: 4,
    },
    taskTitle: {
        fontSize: 14,
        fontWeight: '600',
    },
    subject: {
        fontSize: 12,
    },
    dueDate: {
        fontSize: 11,
    },
    taskLabel: {
        fontSize: 11,
        fontWeight: '700',
    },
    empty: {
        alignItems: 'center',
        paddingVertical: spacing.md,
        gap: spacing.xs,
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        padding: spacing.md,
        gap: spacing.sm,
    },
    emptyIcon: {
        fontSize: 28,
    },
    emptyText: {
        fontSize: 14,
        textAlign: 'center',
    },
    emptyTitle: {
        fontSize: 14,
        fontWeight: '600',
        textAlign: 'center',
    },
    emptyDescription: {
        fontSize: 12,
        textAlign: 'center',
    },
});
