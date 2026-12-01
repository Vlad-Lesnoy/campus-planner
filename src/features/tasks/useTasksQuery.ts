import { useCallback, useEffect, useRef } from 'react';

import {
    useMutation,
    useQuery,
    useQueryClient,
} from '@tanstack/react-query';

import { useAuth } from '../../auth/AuthContext';
import { ApiRequestError } from '../../api/client';

import {
    getTasks,
    getTaskById,
    createTask as apiCreateTask,
    updateTask as apiUpdateTask,
    deleteTask as apiDeleteTask,
} from '../../api/tasks';

import type {
    CreateTaskInput,
    UpdateTaskInput,
} from '../../types/task';

function useUnauthorizedHandler() {
    const { signOut } = useAuth();
    const queryClient = useQueryClient();
    const isHandling = useRef(false);

    return useCallback(
        (error: unknown) => {
            if (
                error instanceof ApiRequestError &&
                error.status === 401 &&
                !isHandling.current
            ) {
                isHandling.current = true;

                void signOut()
                    .catch(() => undefined)
                    .finally(() => {
                        queryClient.clear();
                        isHandling.current = false;
                    });
            }
        },
        [signOut, queryClient]
    );
}

export function useTasksQuery() {
    const { user, accessToken } = useAuth();
    const handleError = useUnauthorizedHandler();

    const query = useQuery({
        queryKey: ['tasks', user?.id ?? ''],
        queryFn: () => getTasks(accessToken!),
        enabled: Boolean(accessToken && user),
    });

    useEffect(() => {
        if (query.error) {
            handleError(query.error);
        }
    }, [query.error, handleError]);

    return {
        ...query,
        tasks: query.data ?? [],
    };
}

export function useTaskDetailsQuery(id: string) {
    const { user, accessToken } = useAuth();
    const handleError = useUnauthorizedHandler();

    const query = useQuery({
        queryKey: ['tasks', user?.id ?? '', id],
        queryFn: () => getTaskById(id, accessToken!),
        enabled: Boolean(accessToken && user && id),
    });

    useEffect(() => {
        if (query.error) {
            handleError(query.error);
        }
    }, [query.error, handleError]);

    return query;
}

export function useTaskMutations() {
    const { user, accessToken } = useAuth();
    const queryClient = useQueryClient();
    const handleError = useUnauthorizedHandler();

    const userId = user?.id ?? '';

    const createMutation = useMutation({
        mutationFn: (input: CreateTaskInput) =>
            apiCreateTask(input, accessToken!),

        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: ['tasks', userId],
            });
        },

        onError: handleError,
    });

    const updateMutation = useMutation({
        mutationFn: ({
                         id,
                         input,
                     }: {
            id: string;
            input: UpdateTaskInput;
        }) => apiUpdateTask(id, input, accessToken!),

        onSuccess: async (_task, variables) => {
            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: ['tasks', userId],
                }),
                queryClient.invalidateQueries({
                    queryKey: ['tasks', userId, variables.id],
                }),
            ]);
        },

        onError: handleError,
    });

    const deleteMutation = useMutation({
        mutationFn: (id: string) =>
            apiDeleteTask(id, accessToken!),

        onSuccess: async (_data, id) => {
            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: ['tasks', userId],
                }),
                queryClient.invalidateQueries({
                    queryKey: ['tasks', userId, id],
                }),
            ]);
        },

        onError: handleError,
    });

    return {
        createTask: createMutation.mutateAsync,

        updateTask: (
            id: string,
            input: UpdateTaskInput
        ) => updateMutation.mutateAsync({ id, input }),

        deleteTask: deleteMutation.mutateAsync,

        isCreating: createMutation.isPending,
        isUpdating: updateMutation.isPending,
        isDeleting: deleteMutation.isPending,
    };
}