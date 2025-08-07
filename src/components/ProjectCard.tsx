import React, { useState } from 'react';
import type { Project } from '../types.js';
import { 
  ClockIcon, 
  CalendarIcon, 
  PencilIcon, 
  TrashIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  PlayIcon
} from '@heroicons/react/24/outline';

interface ProjectCardProps {
  project: Project;
  onUpdate: (project: Project) => void;
  onDelete: (id: string) => void;
  onLogWork: (id: string) => void;
}

const ProjectCard: React.FC<ProjectCardProps> = ({ project, onUpdate, onDelete, onLogWork }) => {
  const [showNotes, setShowNotes] = useState(false);
  const [notes, setNotes] = useState(project.contextNotes || '');

  const daysSinceWorked = project.lastWorked 
    ? Math.floor((Date.now() - project.lastWorked.getTime()) / (1000 * 60 * 60 * 24))
    : null;

  const getHealthColor = () => {
    if (!project.lastWorked) return 'border-red-500 bg-red-50';
    if (daysSinceWorked! > 7) return 'border-red-500 bg-red-50';
    if (daysSinceWorked! > 3) return 'border-yellow-500 bg-yellow-50';
    if (daysSinceWorked! <= 1) return 'border-green-500 bg-green-50';
    return 'border-blue-500 bg-blue-50';
  };

  const getHealthIcon = () => {
    if (!project.lastWorked || daysSinceWorked! > 7) {
      return <ExclamationTriangleIcon className="w-5 h-5 text-red-500" />;
    }
    if (daysSinceWorked! <= 1) {
      return <CheckCircleIcon className="w-5 h-5 text-green-500" />;
    }
    return <ClockIcon className="w-5 h-5 text-yellow-500" />;
  };

  const formatLastWorked = () => {
    if (!project.lastWorked) return 'Never worked on';
    if (daysSinceWorked! === 0) return 'Today';
    if (daysSinceWorked! === 1) return 'Yesterday';
    return `${daysSinceWorked} days ago`;
  };

  const saveNotes = () => {
    onUpdate({ ...project, contextNotes: notes });
    setShowNotes(false);
  };

  const isOverdue = project.deadline && new Date() > project.deadline;

  return (
    <div className={`rounded-lg border-2 p-6 transition-all hover:shadow-lg ${getHealthColor()}`}>
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            {getHealthIcon()}
            <h3 className="font-semibold text-lg text-gray-900 truncate">{project.title}</h3>
            <span className={`px-2 py-1 text-xs font-medium rounded-full ${
              project.type === 'client' 
                ? 'bg-purple-100 text-purple-800'
                : 'bg-blue-100 text-blue-800'
            }`}>
              {project.type}
            </span>
          </div>
          
          {project.clientName && (
            <p className="text-sm text-gray-600 mb-2">Client: {project.clientName}</p>
          )}
          
          {project.description && (
            <p className="text-sm text-gray-700 line-clamp-2">{project.description}</p>
          )}
        </div>
        
        <div className="flex gap-1 ml-2">
          <button
            onClick={() => setShowNotes(!showNotes)}
            className="p-1 text-gray-500 hover:text-gray-700 hover:bg-white rounded"
            title="Edit notes"
          >
            <PencilIcon className="w-4 h-4" />
          </button>
          <button
            onClick={() => onDelete(project.id)}
            className="p-1 text-gray-500 hover:text-red-600 hover:bg-white rounded"
            title="Delete project"
          >
            <TrashIcon className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Status Info */}
      <div className="space-y-2 mb-4">
        <div className="flex items-center gap-2 text-sm">
          <ClockIcon className="w-4 h-4 text-gray-500" />
          <span className={`font-medium ${
            !project.lastWorked || daysSinceWorked! > 3 ? 'text-red-600' : 'text-gray-700'
          }`}>
            {formatLastWorked()}
          </span>
        </div>
        
        {project.deadline && (
          <div className="flex items-center gap-2 text-sm">
            <CalendarIcon className="w-4 h-4 text-gray-500" />
            <span className={`font-medium ${isOverdue ? 'text-red-600' : 'text-gray-700'}`}>
              Due: {project.deadline.toLocaleDateString()}
              {isOverdue && ' (Overdue)'}
            </span>
          </div>
        )}
      </div>

      {/* Notes Section */}
      {showNotes && (
        <div className="mb-4 p-3 bg-white rounded border">
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Add context notes to help you jump back into this project..."
            className="w-full p-2 border rounded text-sm resize-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            rows={3}
          />
          <div className="flex gap-2 mt-2">
            <button
              onClick={saveNotes}
              className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
            >
              Save
            </button>
            <button
              onClick={() => setShowNotes(false)}
              className="px-3 py-1 bg-gray-200 text-gray-700 text-sm rounded hover:bg-gray-300"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Context Notes Display */}
      {project.contextNotes && !showNotes && (
        <div className="mb-4 p-3 bg-white rounded border">
          <p className="text-sm text-gray-700">{project.contextNotes}</p>
        </div>
      )}

      {/* Action Button */}
      <button
        onClick={() => onLogWork(project.id)}
        className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 transition-colors"
      >
        <PlayIcon className="w-5 h-5" />
        Worked on this today
      </button>
    </div>
  );
};

export default ProjectCard;