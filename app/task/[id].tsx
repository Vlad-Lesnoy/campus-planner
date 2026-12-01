import { useState } from 'react';

import {
    ActivityIndicator,
    Alert,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import { router, useLocalSearchParams } from 'expo-router';

import { ApiRequestError } from '../../src/api/client';

import {
    useTaskDetailsQuery,
    useTaskMutations,
} from '../../src/features/tasks/useTasksQuery';

import { useTheme } from '../../src/context/ThemeContext';

import { Screen } from '../../src/components/ui/Screen';
import { AppButton } from '../../src/components/ui/AppButton';
import { EmptyState } from '../../src/components/ui/EmptyState';

import { colors } from '../../src/theme/colors';
import { spacing } from '../../src/theme/spacing';

import { isTaskOverdue } from '../../src/utils/task';

const priorityLabels = {
    low: 'Низкий',
    medium: 'Средний',
    high: 'Высокий',
};

export default function TaskDetailsScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();

    const taskId = Array.isArray(id) ? id[0] : id;

    const query = useTaskDetailsQuery(taskId);

    const {
        updateTask,
        deleteTask,
    } = useTaskMutations();

    const { theme } = useTheme();
    const palette = colors[theme];

    const [isDeleting, setIsDeleting] = useState(false);
    const [isUpdating, setIsUpdating] = useState(false);

    if (query.isLoading) {
        return (
            <Screen>
                <ActivityIndicator size="large" />
                <Text style={{ color: palette.secondaryText }}>
                    Загружаем задачу...
                </Text>
            </Screen>
        );
    }

    if (query.isError || !query.data) {
        const notFound =
            query.error instanceof ApiRequestError &&
            query.error.status === 404;

        return (
            <Screen>
                <EmptyState
                    icon="🔎"
                    title={
                        notFound
                            ? 'Задача не найдена'
                            : 'Не удалось загрузить задачу'
                    }
                    description={
                        notFound
                            ? 'Возможно, задача была удалена.'
                            : 'Проверь подключение к интернету и попробуй ещё раз.'
                    }
                    actionLabel={
                        notFound ? 'Вернуться назад' : 'Повторить'
                    }
                    onAction={() => {
                        if (notFound) {
                            router.back();
                        } else {
                            void query.refetch();
                        }
                    }}
                />
            </Screen>
        );
    }

    const task = query.data;
    const overdue = isTaskOverdue(task);

    const handleToggleStatus = async () => {
        try {
            setIsUpdating(true);

            await updateTask(task.id, {
                status:
                    task.status === 'completed'
                        ? 'active'
                        : 'completed',
            });
        } catch (error) {
            Alert.alert(
                'Ошибка',
                error instanceof Error
                    ? error.message
                    : 'Не удалось изменить задачу'
            );
        } finally {
            setIsUpdating(false);
        }
    };

    const handleDelete = async () => {
        try {
            setIsDeleting(true);

            await deleteTask(task.id);

            router.back();
        } catch (error) {
            Alert.alert(
                'Ошибка',
                error instanceof Error
                    ? error.message
                    : 'Не удалось удалить задачу'
            );
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <Screen>
            <Text style={[styles.heading, { color: palette.text }]}>
                Подробности задачи
            </Text>

            <View
                style={[
                    styles.card,
                    {
                        backgroundColor: palette.surface,
                        borderColor: palette.border,
                    },
                ]}
            >
                <Text style={[styles.title, { color: palette.text }]}>
                    {task.title}
                </Text>

                <View style={styles.field}>
                    <Text style={[styles.label, { color: palette.secondaryText }]}>
                        Предмет
                    </Text>
                    <Text style={[styles.value, { color: palette.text }]}>
                        {task.subject}
                    </Text>
                </View>

                <View style={styles.field}>
                    <Text style={[styles.label, { color: palette.secondaryText }]}>
                        Приоритет
                    </Text>
                    <Text style={[styles.value, { color: palette.text }]}>
                        {priorityLabels[task.priority]}
                    </Text>
                </View>

                <View style={styles.field}>
                    <Text style={[styles.label, { color: palette.secondaryText }]}>
                        Статус
                    </Text>
                    <Text style={[styles.value, { color: palette.text }]}>
                        {task.status === 'completed'
                            ? 'Завершена'
                            : 'Активна'}
                    </Text>
                </View>

                <View style={styles.field}>
                    <Text style={[styles.label, { color: palette.secondaryText }]}>
                        Создана
                    </Text>
                    <Text style={[styles.value, { color: palette.text }]}>
                        {new Date(task.createdAt).toLocaleString()}
                    </Text>
                </View>

                <View style={styles.field}>
                    <Text style={[styles.label, { color: palette.secondaryText }]}>
                        Последнее изменение
                    </Text>
                    <Text style={[styles.value, { color: palette.text }]}>
                        {new Date(task.updatedAt).toLocaleString()}
                    </Text>
                </View>

                {task.dueDate ? (
                    <View style={styles.field}>
                        <Text style={[styles.label, { color: palette.secondaryText }]}>
                            Срок выполнения
                        </Text>
                        <Text
                            style={[
                                styles.value,
                                {
                                    color: overdue
                                        ? palette.danger
                                        : palette.text,
                                },
                            ]}
                        >
                            {task.dueDate}
                            {overdue ? ' — просрочена' : ''}
                        </Text>
                    </View>
                ) : null}
            </View>

            <View style={styles.actions}>
                <AppButton
                    title={
                        isUpdating
                            ? 'Сохранение...'
                            : task.status === 'completed'
                                ? 'Вернуть в активные'
                                : 'Завершить задачу'
                    }
                    onPress={() => {
                        void handleToggleStatus();
                    }}
                    disabled={isUpdating}
                />

                <AppButton
                    title="Редактировать"
                    variant="secondary"
                    onPress={() =>
                        router.push({
                            pathname: '/task/edit/[id]',
                            params: { id: task.id },
                        })
                    }
                />

                <AppButton
                    title={isDeleting ? 'Удаление...' : 'Удалить задачу'}
                    variant="secondary"
                    onPress={() => {
                        void handleDelete();
                    }}
                    disabled={isDeleting}
                />

                <AppButton
                    title="Назад"
                    variant="secondary"
                    onPress={() => router.back()}
                />
            </View>
        </Screen>
    );
}

const styles = StyleSheet.create({
    heading: {
        fontSize: 24,
        fontWeight: '700',
    },
    card: {
        padding: spacing.md,
        borderRadius: 12,
        borderWidth: 1,
        gap: spacing.md,
    },
    title: {
        fontSize: 22,
        fontWeight: '700',
    },
    field: {
        gap: spacing.xs,
    },
    label: {
        fontSize: 13,
    },
    value: {
        fontSize: 16,
    },
    actions: {
        gap: spacing.sm,
    },
});