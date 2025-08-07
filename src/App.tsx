import { useState, useEffect } from 'react';
import type { Project } from './types.js';
import ProjectCard from './components/ProjectCard';
import ProjectForm from './components/ProjectForm';
import { PlusIcon } from '@heroicons/react/24/outline';

const STORAGE_KEY = 'project-pulse-data';

function App() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [filter, setFilter] = useState<'all' | 'client' | 'personal'>('all');

  // Load projects from localStorage
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      setProjects(parsed.map((p: any) => ({
        ...p,
        lastWorked: p.lastWorked ? new Date(p.lastWorked) : undefined,
        createdAt: new Date(p.createdAt),
        deadline: p.deadline ? new Date(p.deadline) : undefined,
      })));
    }
  }, []);

  // Save projects to localStorage
  useEffect(() => {
    if (projects.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
    }
  }, [projects]);

  const addProject = (project: Omit<Project, 'id' | 'createdAt'>) => {
    const newProject: Project = {
      ...project,
      id: Date.now().toString(),
      createdAt: new Date(),
    };
    setProjects(prev => [...prev, newProject]);
    setShowAddForm(false);
  };

  const updateProject = (updatedProject: Project) => {
    setProjects(prev => prev.map(p => p.id === updatedProject.id ? updatedProject : p));
  };

  const deleteProject = (id: string) => {
    setProjects(prev => prev.filter(p => p.id !== id));
  };

  const logWork = (id: string) => {
    setProjects(prev => prev.map(p => 
      p.id === id ? { ...p, lastWorked: new Date() } : p
    ));
  };

  const filteredProjects = projects.filter(p => {
    if (filter === 'all') return p.status === 'active';
    return p.status === 'active' && p.type === filter;
  });

  // Sort projects by urgency (neglected projects first)
  const sortedProjects = [...filteredProjects].sort((a, b) => {
    const daysSinceA = a.lastWorked ? Math.floor((Date.now() - a.lastWorked.getTime()) / (1000 * 60 * 60 * 24)) : 999;
    const daysSinceB = b.lastWorked ? Math.floor((Date.now() - b.lastWorked.getTime()) / (1000 * 60 * 60 * 24)) : 999;
    
    // Priority: client > personal, then by days since last worked
    if (a.type !== b.type) {
      return a.type === 'client' ? -1 : 1;
    }
    
    return daysSinceB - daysSinceA;
  });

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">MultiVerse</h1>
          <p className="text-gray-600">Keep track of all your projects at a glance</p>
        </div>

        {/* Controls */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex gap-2">
            <button
              onClick={() => setFilter('all')}
              className={`px-4 py-2 rounded-lg font-medium ${
                filter === 'all' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              All Projects
            </button>
            <button
              onClick={() => setFilter('client')}
              className={`px-4 py-2 rounded-lg font-medium ${
                filter === 'client' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              Client Work
            </button>
            <button
              onClick={() => setFilter('personal')}
              className={`px-4 py-2 rounded-lg font-medium ${
                filter === 'personal' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              Personal
            </button>
          </div>
          
          <button
            onClick={() => setShowAddForm(true)}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium"
          >
            <PlusIcon className="w-5 h-5" />
            Add Project
          </button>
        </div>

        {/* Project Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sortedProjects.map(project => (
            <ProjectCard
              key={project.id}
              project={project}
              onUpdate={updateProject}
              onDelete={deleteProject}
              onLogWork={logWork}
            />
          ))}
        </div>

        {sortedProjects.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg mb-4">No active projects found</p>
            <button
              onClick={() => setShowAddForm(true)}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
            >
              Create Your First Project
            </button>
          </div>
        )}

        {/* Add Project Form Modal */}
        {showAddForm && (
          <ProjectForm
            onSubmit={addProject}
            onCancel={() => setShowAddForm(false)}
          />
        )}
      </div>
    </div>
  );
}

export default App;
