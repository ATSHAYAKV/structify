import React from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { HiOutlinePlus } from 'react-icons/hi2';
import TaskCard from './TaskCard';

/**
 * Kanban board with drag-and-drop functionality
 */
const KanbanBoard = ({ tasks = [], onTaskMove, onTaskClick, onAddTask }) => {
  const columns = [
    { id: 'todo', title: 'To Do', color: 'bg-gray-100', count: tasks.filter(t => t.status === 'todo').length },
    { id: 'in_progress', title: 'In Progress', color: 'bg-yellow-100', count: tasks.filter(t => t.status === 'in_progress').length },
    { id: 'review', title: 'Review', color: 'bg-purple-100', count: tasks.filter(t => t.status === 'review').length },
    { id: 'done', title: 'Done', color: 'bg-green-100', count: tasks.filter(t => t.status === 'done').length },
  ];

  const handleDragEnd = (result) => {
    if (!result.destination) return;

    const { source, destination, draggableId } = result;

    if (source.droppableId === destination.droppableId && source.index === destination.index) {
      return;
    }

    if (onTaskMove) {
      onTaskMove(draggableId, source.droppableId, destination.droppableId, destination.index);
    }
  };

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {columns.map((column) => (
          <div key={column.id} className="flex flex-col">
            {/* Column header */}
            <div className="flex items-center justify-between mb-3 px-2">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold text-gray-700">{column.title}</h3>
                <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                  {column.count}
                </span>
              </div>
              {column.id === 'todo' && (
                <button
                  onClick={onAddTask}
                  className="p-1 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <HiOutlinePlus className="w-4 h-4 text-gray-500" />
                </button>
              )}
            </div>

            {/* Droppable column */}
            <Droppable droppableId={column.id}>
              {(provided, snapshot) => (
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  className={`
                    flex-1 min-h-[200px] rounded-xl p-2 transition-colors duration-200
                    ${snapshot.isDraggingOver ? 'bg-primary-50/50' : 'bg-gray-50/50'}
                  `}
                >
                  <div className="space-y-2">
                    {tasks
                      .filter(t => t.status === column.id)
                      .map((task, index) => (
                        <Draggable key={task._id} draggableId={task._id} index={index}>
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                            >
                              <TaskCard
                                task={task}
                                onClick={() => onTaskClick?.(task)}
                                isDragging={snapshot.isDragging}
                              />
                            </div>
                          )}
                        </Draggable>
                      ))}
                    {provided.placeholder}
                  </div>
                </div>
              )}
            </Droppable>
          </div>
        ))}
      </div>
    </DragDropContext>
  );
};

export default KanbanBoard;