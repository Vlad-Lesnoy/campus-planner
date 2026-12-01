import { useMemo, useState } from 'react';

import {
    ActivityIndicator,
    Alert,
    FlatList,
    RefreshControl,
    StyleSheet,
    Text,
    View,
} from 'react-native';

import { router } from 'expo-router';

import type { Task, TaskStatus } from '../src/types/task';

import {
    useTasksQuery,
    useTaskMutations,
} from '../src/features/tasks/useTasksQuery';

import { useTheme } from '../src/context/ThemeContext';

import { Screen } from '../src/components/ui/Screen';
import { AppButton } from '../src/components/ui/AppButton';
import { AppInput } from '../src/components/ui/AppInput';
import { EmptyState } from '../src/components/ui/EmptyState';
import { TaskCard } from '../src/components/task/TaskCard';
import { PriorityTasksPanel } from '../src/components/task/PriorityTasksPanel';
import { ProgressBar } from '../src/components/ui/ProgressBar';

import {
    countTasks,
    filterTasks,
    sortTasksByPriority,
} from '../src/utils/task';

import { colors } from '../src/theme/colors';
import { spacing } from '../src/theme/spacing';

export default function HomeScreen() {
    const query = useTasksQuery();

    const {
        updateTask,
        deleteTask,
    } = useTaskMutations();

    const { theme } = useTheme();
    const palette = colors[theme];

    const [search, setSearch] = useState('');

    const [statusFilter, setStatusFilter] = useState<
        'all' | TaskStatus
    >('all');

    const tasks = query.tasks;

    const stats = countTasks(tasks);

    const visibleTasks = useMemo(() => {
        const searchedTasks = filterTasks(tasks, search);

        const filteredTasks =
            statusFilter === 'all'
                ? searchedTasks
                : searchedTasks.filter(
                    (task) => task.status === statusFilter
                );

        return sortTasksByPriority(filteredTasks);
    }, [tasks, search, statusFilter]);

    const openTask = (task: Task) => {
        router.push({
            pathname: '/task/[id]',
            params: { id: task.id },
        });
    };

    const handleToggleStatus = async (id: string) => {
        const task = tasks.find((item) => item.id === id);

        if (!task) {
            return;
        }

        try {
            await updateTask(id, {
                status:
                    task.status === 'active'
                        ? 'completed'
                        : 'active',
            });
        } catch (error) {
            Alert.alert(
                'Ошибка',
                error instanceof Error
                    ? error.message
                    : 'Не удалось изменить задачу'
            );
        }
    };

    const handleDelete = async (id: string) => {
        try {
            await deleteTask(id);
        } catch (error) {
            Alert.alert(
                'Ошибка',
                error instanceof Error
                    ? error.message
                    : 'Не удалось удалить задачу'
            );
        }
    };

    const listHeader = (
        <View style={styles.headerContainer}>
            <View style={styles.header}>
                <Text
                    style={[
                        styles.title,
                        { color: palette.text },
                    ]}
                >
                    Учебные задачи
                </Text>

                <Text style={{ color: palette.secondaryText }}>
                    Планируй учёбу и следи за выполнением заданий
                </Text>
            </View>

            {query.isError && tasks.length > 0 ? (
                <Text style={{ color: palette.danger }}>
                    Не удалось обновить данные. Показаны последние
                    загруженные задачи.
                </Text>
            ) : null}

            <View
                style={[
                    styles.statistics,
                    {
                        backgroundColor: palette.surface,
                        borderColor: palette.border,
                    },
                ]}
            >
                <View style={styles.statisticItem}>
                    <Text
                        style={[
                            styles.statisticNumber,
                            { color: palette.primary },
                        ]}
                    >
                        {stats.active}
                    </Text>

                    <Text style={{ color: palette.secondaryText }}>
                        Активных
                    </Text>
                </View>

                <View style={styles.statisticItem}>
                    <Text
                        style={[
                            styles.statisticNumber,
                            { color: palette.success },
                        ]}
                    >
                        {stats.completed}
                    </Text>

                    <Text style={{ color: palette.secondaryText }}>
                        Завершённых
                    </Text>
                </View>
            </View>

            <View
                style={[
                    styles.progressCard,
                    {
                        backgroundColor: palette.surface,
                        borderColor: palette.border,
                    },
                ]}
            >
                <ProgressBar
                    completed={stats.completed}
                    total={stats.total}
                />
            </View>

            <PriorityTasksPanel
                tasks={tasks}
                isLoading={query.isLoading}
                onTaskPress={openTask}
            />

            <View style={styles.allTasksHeading}>
                <Text
                    style={[
                        styles.allTasksTitle,
                        { color: palette.text },
                    ]}
                >
                    Все задачи
                </Text>

                <Text
                    style={[
                        styles.allTasksCount,
                        { color: palette.secondaryText },
                    ]}
                >
                    {visibleTasks.length}
                </Text>
            </View>

            <AppInput
                label="Поиск задач"
                value={search}
                onChangeText={setSearch}
                placeholder="Название задачи или предмет"
            />

            <View style={styles.filters}>
                <View style={styles.filterButton}>
                    <AppButton
                        title="Все"
                        variant={
                            statusFilter === 'all'
                                ? 'primary'
                                : 'secondary'
                        }
                        onPress={() => setStatusFilter('all')}
                    />
                </View>

                <View style={styles.filterButton}>
                    <AppButton
                        title="Активные"
                        variant={
                            statusFilter === 'active'
                                ? 'primary'
                                : 'secondary'
                        }
                        onPress={() => setStatusFilter('active')}
                    />
                </View>

                <View style={styles.filterButton}>
                    <AppButton
                        title="Выполненные"
                        variant={
                            statusFilter === 'completed'
                                ? 'primary'
                                : 'secondary'
                        }
                        onPress={() => setStatusFilter('completed')}
                    />
                </View>
            </View>

            <View style={styles.mainActions}>
                <View style={styles.actionButton}>
                    <AppButton
                        title="Добавить задачу"
                        onPress={() => router.push('/task/new')}
                    />
                </View>

                <View style={styles.actionButton}>
                    <AppButton
                        title="Настройки"
                        variant="secondary"
                        onPress={() => router.push('/settings')}
                    />
                </View>
            </View>
        </View>
    );

    return (
        <Screen scrollable={false}>
            <FlatList
                style={styles.list}
                data={visibleTasks}
                keyExtractor={(item) => item.id}
                ListHeaderComponent={listHeader}

                refreshControl={
                    <RefreshControl
                        refreshing={query.isRefetching}
                        onRefresh={() => {
                            void query.refetch();
                        }}
                    />
                }

                renderItem={({ item }) => (
                    <TaskCard
                        task={item}
                        onPress={() => openTask(item)}
                        onToggleStatus={() => {
                            void handleToggleStatus(item.id);
                        }}
                        onDelete={() => {
                            void handleDelete(item.id);
                        }}
                    />
                )}

                ItemSeparatorComponent={() => (
                    <View style={{ height: spacing.sm }} />
                )}

                ListEmptyComponent={
                    query.isLoading ? (
                        <View style={styles.loading}>
                            <ActivityIndicator size="large" />

                            <Text style={{ color: palette.secondaryText }}>
                                Загружаем задачи...
                            </Text>
                        </View>
                    ) : query.isError ? (
                        <EmptyState
                            icon="⚠️"
                            title="Не удалось загрузить задачи"
                            description="Проверь подключение к интернету и попробуй ещё раз."
                            actionLabel="Повторить"
                            onAction={() => {
                                void query.refetch();
                            }}
                        />
                    ) : (
                        <EmptyState
                            icon={search.trim() ? '🔎' : '📚'}
                            title={
                                search.trim() || statusFilter !== 'all'
                                    ? 'Задачи не найдены'
                                    : 'Пока нет задач'
                            }
                            description={
                                search.trim()
                                    ? 'Попробуй изменить поисковый запрос или фильтр.'
                                    : statusFilter === 'active'
                                        ? 'Активных задач пока нет.'
                                        : statusFilter === 'completed'
                                            ? 'Завершённых задач пока нет.'
                                            : 'Добавь первую задачу, чтобы начать планирование.'
                            }
                            actionLabel={
                                search.trim()
                                    ? undefined
                                    : 'Добавить задачу'
                            }
                            onAction={
                                search.trim()
                                    ? undefined
                                    : () => router.push('/task/new')
                            }
                        />
                    )
                }

                contentContainerStyle={styles.listContent}
                keyboardShouldPersistTaps="handled"
            />
        </Screen>
    );
}

const styles = StyleSheet.create({
    headerContainer: {
        gap: spacing.md,
    },
    header: {
        gap: spacing.xs,
    },
    title: {
        fontSize: 28,
        fontWeight: '700',
    },
    statistics: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        padding: spacing.md,
        borderWidth: 1,
        borderRadius: 12,
    },
    statisticItem: {
        alignItems: 'center',
        gap: spacing.xs,
    },
    statisticNumber: {
        fontSize: 24,
        fontWeight: '700',
    },
    progressCard: {
        padding: spacing.md,
        borderWidth: 1,
        borderRadius: 12,
    },
    allTasksHeading: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    allTasksTitle: {
        fontSize: 20,
        fontWeight: '700',
    },
    allTasksCount: {
        fontSize: 14,
    },
    mainActions: {
        flexDirection: 'row',
        gap: spacing.sm,
    },
    actionButton: {
        flex: 1,
    },
    list: {
        flex: 1,
    },
    listContent: {
        flexGrow: 1,
        paddingBottom: spacing.md,
        gap: spacing.sm,
    },
    filters: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: spacing.sm,
    },
    filterButton: {
        flexGrow: 1,
        flexBasis: 90,
    },
    loading: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: spacing.xl,
        gap: spacing.md,
    },
});
