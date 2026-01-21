import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Calendar, Tag } from 'lucide-react';
import { format } from 'date-fns';
import Badge from '../Shared/Badge';

const KanbanCard = ({ task }) => {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging
    } = useSortable({ id: task.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1
    };

    const priorityColors = {
        high: 'danger',
        medium: 'warning',
        low: 'info'
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            {...attributes}
            {...listeners}
            className="kanban-card"
        >
            <div className="kanban-card-header">
                <h4>{task.title}</h4>
                <Badge variant={priorityColors[task.priority]} size="small">
                    {task.priority}
                </Badge>
            </div>

            {task.description && (
                <p className="kanban-card-description">{task.description}</p>
            )}

            <div className="kanban-card-footer">
                {task.dueDate && (
                    <span className="card-due-date">
                        <Calendar size={14} />
                        {format(new Date(task.dueDate), 'MMM d')}
                    </span>
                )}

                {task.tags && task.tags.length > 0 && (
                    <span className="card-tags">
                        <Tag size={14} />
                        {task.tags.length}
                    </span>
                )}
            </div>
        </div>
    );
};

export default KanbanCard;
