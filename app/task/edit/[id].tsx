import { ActivityIndicator, Text } from 'react-native';

import { router, useLocalSearchParams } from 'expo-router';

import { ApiRequestError } from '../../../src/api/client';

import {
    useTaskDetailsQuery,
    useTaskMutations,
} from '../../../src/features/tasks/useTasksQuery';

import { useTheme } from '../../../src/context/ThemeContext';

import { TaskForm } from '../../../src/components/task/TaskForm';
import { Screen } from '../../../src/components/ui/Screen';
import { EmptyState } from '../../../src/components/ui/EmptyState';

import { colors } from '../../../src/theme/colors';
import { spacing } from '../../../src/theme/spacing';

export default function EditTaskScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();

    const taskId = Array.isArray(id) ? id[0] : id;

    const query = useTaskDetailsQuery(taskId);

    const { updateTask } = useTaskMutations();

    const { theme } = useTheme();
    const palette = colors[theme];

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
                            ? 'Невозможно отредактировать удалённую задачу.'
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

    const handleSubmit = async (
        input: Parameters<typeof updateTask>[1]
    ) => {
        await updateTask(task.id, input);

        router.replace({
            pathname: '/task/[id]',
            params: { id: task.id },
        });
    };

    return (
        <Screen>
            <Text
                style={{
                    color: palette.text,
                    fontSize: 24,
                    fontWeight: '700',
                    marginBottom: spacing.sm,
                }}
            >
                Редактирование задачи
            </Text>

            <TaskForm
                key={task.id}
                initialTask={task}
                submitLabel="Сохранить изменения"
                onSubmit={handleSubmit}
            />
        </Screen>
    );
}
