import type { Task } from '../types/task';

export interface PriorityTaskSummary {
    tasks: Task[];
    overdueCount: number;
    dueSoonCount: number;
    highPriorityCount: number;
}

function getDaysUntilDue(
    dueDate: string | null | undefined
): number | null {
    if (!dueDate) {
        return null;
    }

    const datePart = dueDate.slice(0, 10);
    const dueDateValue = new Date(`${datePart}T00:00:00`);

    if (Number.isNaN(dueDateValue.getTime())) {
        return null;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const difference =
        dueDateValue.getTime() - today.getTime();

    return Math.round(
        difference / (1000 * 60 * 60 * 24)
    );
}

function getTaskCategory(task: Task): number {
    const days = getDaysUntilDue(task.dueDate);

    if (days !== null && days < 0) {
        return 0;
    }

    if (days !== null && days <= 3) {
        return 1;
    }

    return 2;
}

export function getPriorityTaskSummary(
    allTasks: Task[]
): PriorityTaskSummary {
    const activeTasks = allTasks.filter(
        (task) => task.status === 'active'
    );

    const overdueCount = activeTasks.filter((task) => {
        const days = getDaysUntilDue(task.dueDate);
        return days !== null && days < 0;
    }).length;

    const dueSoonCount = activeTasks.filter((task) => {
        const days = getDaysUntilDue(task.dueDate);
        return days !== null && days >= 0 && days <= 3;
    }).length;

    const highPriorityCount = activeTasks.filter(
        (task) => task.priority === 'high'
    ).length;

    const priorityTasks = activeTasks
        .filter((task) => {
            const days = getDaysUntilDue(task.dueDate);

            return (
                (days !== null && days < 0) ||
                (days !== null && days <= 3) ||
                task.priority === 'high'
            );
        })
        .sort((a, b) => {
            const categoryDifference =
                getTaskCategory(a) - getTaskCategory(b);

            if (categoryDifference !== 0) {
                return categoryDifference;
            }

            const aDays = getDaysUntilDue(a.dueDate);
            const bDays = getDaysUntilDue(b.dueDate);

            if (aDays !== null && bDays !== null) {
                return aDays - bDays;
            }

            if (aDays !== null) {
                return -1;
            }

            if (bDays !== null) {
                return 1;
            }

            return 0;
        });

    return {
        tasks: priorityTasks,
        overdueCount,
        dueSoonCount,
        highPriorityCount,
    };
}

export function getPriorityTaskLabel(task: Task): string {
    const days = getDaysUntilDue(task.dueDate);

    if (days !== null && days < 0) {
        return 'Просрочено';
    }

    if (days !== null && days <= 3) {
        return 'Скоро срок';
    }

    return 'Высокий приоритет';
}
