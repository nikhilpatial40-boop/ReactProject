import React, { useState } from 'react';
import { DndContext, useDraggable, useDroppable, DragOverlay, closestCorners } from '@dnd-kit/core';
import { FaClock, FaCheckCircle, FaSpinner, FaEye, FaEdit, FaTrash } from 'react-icons/fa';

// Droppable Column Component
function KanbanColumn({ id, title, icon: Icon, children, colorClass }) {
  const { isOver, setNodeRef } = useDroppable({ id });

  return (
    <div
      ref={setNodeRef}
      className={`flex-1 flex flex-col min-w-[300px] bg-gray-50/50 dark:bg-[#1a1b23] rounded-2xl p-4 border-2 transition-colors ${
        isOver ? 'border-purple-400 dark:border-purple-500 bg-purple-50/20' : 'border-transparent'
      }`}
    >
      <div className="flex items-center gap-2 mb-4 px-2">
        <Icon className={`text-lg ${colorClass}`} />
        <h3 className="font-bold text-gray-700 dark:text-gray-200">{title}</h3>
        <span className="ml-auto bg-white dark:bg-[#2a2c38] text-xs font-bold px-2.5 py-1 rounded-full shadow-sm">
          {React.Children.count(children)}
        </span>
      </div>
      <div className="flex-1 flex flex-col gap-3 min-h-[150px]">
        {children}
      </div>
    </div>
  );
}

// Draggable Task Card Component
function KanbanCard({ task, getClientName, getUserName, renderPriorityBadge, openEditForm, setDeleteModal, isOverlay }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: task._id,
    data: { task }
  });

  const style = transform ? {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
  } : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`bg-white dark:bg-[#1f2028] p-4 rounded-xl border border-gray-100 dark:border-[#2e303a] shadow-sm flex flex-col gap-3 cursor-grab active:cursor-grabbing hover:shadow-md transition-shadow group ${
        isDragging ? 'opacity-50 ring-2 ring-purple-500' : ''
      } ${isOverlay ? 'rotate-2 scale-105 shadow-xl ring-2 ring-purple-500 cursor-grabbing z-50' : ''}`}
    >
      <div className="flex justify-between items-start gap-2">
        <h4 className="font-bold text-gray-800 dark:text-gray-100 text-sm leading-snug">{task.taskName}</h4>
        <div className="shrink-0">{renderPriorityBadge(task.priority)}</div>
      </div>
      
      <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2">
        {task.description || "No description provided."}
      </p>

      <div className="flex items-center justify-between mt-2 pt-3 border-t border-gray-50 dark:border-[#2e303a]">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center text-[10px] font-bold shrink-0">
            {getUserName(task.assignee).charAt(0).toUpperCase()}
          </div>
          <span className="text-xs font-medium text-gray-600 dark:text-gray-300 truncate max-w-[100px]">
            {getClientName(task.client)}
          </span>
        </div>
        
        {/* Quick Actions (Don't trigger drag) */}
        <div 
          className={`flex items-center gap-2 transition-opacity ${isOverlay ? 'opacity-0' : 'opacity-0 group-hover:opacity-100'}`}
          onPointerDown={(e) => e.stopPropagation()} 
        >
          <button onClick={() => openEditForm(task, "view")} className="text-gray-400 hover:text-purple-600 transition-colors p-1" title="View">
            <FaEye />
          </button>
          <button onClick={() => openEditForm(task, "edit")} className="text-gray-400 hover:text-blue-600 transition-colors p-1" title="Edit">
            <FaEdit />
          </button>
          <button onClick={() => setDeleteModal({ isOpen: true, taskId: task._id })} className="text-gray-400 hover:text-red-500 transition-colors p-1" title="Delete">
            <FaTrash />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function KanbanBoard({ tasks, onTaskMove, getClientName, getUserName, renderPriorityBadge, openEditForm, setDeleteModal }) {
  const [activeTask, setActiveTask] = useState(null);

  const handleDragStart = (event) => {
    const { active } = event;
    const task = active.data.current?.task;
    setActiveTask(task);
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    setActiveTask(null);

    if (!over) return; // Dropped outside a column

    const taskId = active.id;
    const newStatus = over.id; // column id is the status ('Pending', 'In Progress', 'Completed')
    const task = active.data.current?.task;

    if (task && task.status !== newStatus) {
      onTaskMove(taskId, newStatus);
    }
  };

  const columns = [
    { id: "Pending", title: "Pending", icon: FaClock, colorClass: "text-amber-500" },
    { id: "In Progress", title: "In Progress", icon: FaSpinner, colorClass: "text-blue-500" },
    { id: "Completed", title: "Completed", icon: FaCheckCircle, colorClass: "text-emerald-500" }
  ];

  return (
    <DndContext 
      collisionDetection={closestCorners} 
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-6 overflow-x-auto pb-4 h-full min-h-[500px]">
        {columns.map(col => (
          <KanbanColumn key={col.id} id={col.id} title={col.title} icon={col.icon} colorClass={col.colorClass}>
            {tasks.filter(t => t.status === col.id).map(task => (
              <KanbanCard 
                key={task._id} 
                task={task} 
                getClientName={getClientName}
                getUserName={getUserName}
                renderPriorityBadge={renderPriorityBadge}
                openEditForm={openEditForm}
                setDeleteModal={setDeleteModal}
              />
            ))}
          </KanbanColumn>
        ))}
      </div>

      <DragOverlay>
        {activeTask ? (
          <KanbanCard 
            task={activeTask} 
            getClientName={getClientName}
            getUserName={getUserName}
            renderPriorityBadge={renderPriorityBadge}
            openEditForm={openEditForm}
            setDeleteModal={setDeleteModal}
            isOverlay={true}
          />
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
