import { useState, useEffect } from 'react';
import type { Project } from '@/types.js';
import ProjectCard from './components/ProjectCard';
import ProjectForm from './components/ProjectForm';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Plus, Filter, TrendingUp, Users, User, AlertTriangle } from 'lucide-react';
import { ThemeToggleButton } from './components/ThemeToggle';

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
      setProjects(parsed.map((p: any, index: number) => ({
        ...p,
        lastWorked: p.lastWorked ? new Date(p.lastWorked) : undefined,
        createdAt: new Date(p.createdAt),
        deadline: p.deadline ? new Date(p.deadline) : undefined,
        // Add default values for new fields
        progress: p.progress || 0,
        priority: p.priority || 'medium',
        tags: p.tags || [],
        completedHours: p.completedHours || 0,
        workSessions: p.workSessions ? p.workSessions.map((ws: any) => ({
          ...ws,
          date: new Date(ws.date)
        })) : [],
        todayHours: p.todayHours || 0,
        sortOrder: p.sortOrder || index,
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
      progress: project.progress || 0,
      priority: project.priority || 'medium',
      tags: project.tags || [],
      completedHours: project.completedHours || 0,
      workSessions: [],
      todayHours: 0,
      sortOrder: projects.length,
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

  const logWork = (id: string, hours: number = 1) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    setProjects(prev => prev.map(p => {
      if (p.id !== id) return p;
      
      const newSession = {
        id: Date.now().toString(),
        projectId: id,
        date: new Date(),
        hours,
      };
      
      const updatedSessions = [...(p.workSessions || []), newSession];
      const todaysSessions = updatedSessions.filter(session => {
        const sessionDate = new Date(session.date);
        sessionDate.setHours(0, 0, 0, 0);
        return sessionDate.getTime() === today.getTime();
      });
      
      const todayHours = todaysSessions.reduce((sum, session) => sum + (session.hours || 0), 0);
      const totalCompletedHours = updatedSessions.reduce((sum, session) => sum + (session.hours || 0), 0);
      
      return {
        ...p,
        lastWorked: new Date(),
        workSessions: updatedSessions,
        todayHours,
        completedHours: totalCompletedHours,
      };
    }));
  };

  const undoTodaysWork = (id: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    setProjects(prev => prev.map(p => {
      if (p.id !== id) return p;
      
      const updatedSessions = (p.workSessions || []).filter(session => {
        const sessionDate = new Date(session.date);
        sessionDate.setHours(0, 0, 0, 0);
        return sessionDate.getTime() !== today.getTime();
      });
      
      const totalCompletedHours = updatedSessions.reduce((sum, session) => sum + (session.hours || 0), 0);
      
      // Find the most recent work date
      const lastWorked = updatedSessions.length > 0 
        ? new Date(Math.max(...updatedSessions.map(s => s.date.getTime())))
        : undefined;
      
      return {
        ...p,
        lastWorked,
        workSessions: updatedSessions,
        todayHours: 0,
        completedHours: totalCompletedHours,
      };
    }));
  };

  const filteredProjects = projects.filter(p => {
    if (filter === 'all') return p.status === 'active';
    return p.status === 'active' && p.type === filter;
  });

  // Enhanced stable sorting algorithm
  const sortedProjects = [...filteredProjects].sort((a, b) => {
    const daysSinceA = a.lastWorked ? Math.floor((Date.now() - a.lastWorked.getTime()) / (1000 * 60 * 60 * 24)) : 999;
    const daysSinceB = b.lastWorked ? Math.floor((Date.now() - b.lastWorked.getTime()) / (1000 * 60 * 60 * 24)) : 999;
    
    // Priority sorting: critical > high > medium > low
    const priorityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
    const priorityDiff = priorityOrder[b.priority] - priorityOrder[a.priority];
    if (priorityDiff !== 0) return priorityDiff;
    
    // Then client projects first
    if (a.type !== b.type) {
      return a.type === 'client' ? -1 : 1;
    }
    
    // Then by neglect level, but with more stable buckets
    const getNectBucket = (days: number) => {
      if (days > 7) return 4; // Very neglected
      if (days > 3) return 3; // Neglected
      if (days > 1) return 2; // Needs attention
      if (days === 1) return 1; // Recent
      return 0; // Today
    };
    
    const bucketA = getNectBucket(daysSinceA);
    const bucketB = getNectBucket(daysSinceB);
    
    if (bucketA !== bucketB) {
      return bucketB - bucketA; // Higher neglect bucket first
    }
    
    // Within same bucket, maintain original order (stable sort)
    return (a.sortOrder || 0) - (b.sortOrder || 0);
  });

  // Statistics
  const stats = {
    total: filteredProjects.length,
    critical: filteredProjects.filter(p => {
      const daysSince = p.lastWorked ? Math.floor((Date.now() - p.lastWorked.getTime()) / (1000 * 60 * 60 * 24)) : 999;
      return !p.lastWorked || daysSince > 7;
    }).length,
    client: filteredProjects.filter(p => p.type === 'client').length,
    personal: filteredProjects.filter(p => p.type === 'personal').length,
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-4xl font-bold tracking-tight mb-2">MultiVerse</h1>
              <p className="text-lg text-muted-foreground">
                Visual project management for focused freelancers
              </p>
            </div>
            <div className="flex items-center gap-3">
              <ThemeToggleButton />
              <Button
                onClick={() => setShowAddForm(true)}
                size="lg"
                className="gap-2"
              >
                <Plus className="h-5 w-5" />
                New Project
              </Button>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold">{stats.total}</div>
                <div className="text-sm text-muted-foreground">Active Projects</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-destructive">{stats.critical}</div>
                <div className="text-sm text-muted-foreground">Need Attention</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-purple-600">{stats.client}</div>
                <div className="text-sm text-muted-foreground">Client Work</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-blue-600">{stats.personal}</div>
                <div className="text-sm text-muted-foreground">Personal</div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Filter Controls */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <div className="flex gap-2">
            <Button
              variant={filter === 'all' ? 'default' : 'outline'}
              onClick={() => setFilter('all')}
              className="gap-2"
            >
              <Filter className="h-4 w-4" />
              All Projects
            </Button>
            <Button
              variant={filter === 'client' ? 'default' : 'outline'}
              onClick={() => setFilter('client')}
              className="gap-2"
            >
              <Users className="h-4 w-4" />
              Client Work
            </Button>
            <Button
              variant={filter === 'personal' ? 'default' : 'outline'}
              onClick={() => setFilter('personal')}
              className="gap-2"
            >
              <User className="h-4 w-4" />
              Personal
            </Button>
          </div>
        </div>

        {/* Critical Projects Alert */}
        {stats.critical > 0 && (
          <Card className="mb-6 border-destructive/50 bg-destructive/5">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <AlertTriangle className="h-5 w-5 text-destructive" />
                <div>
                  <p className="font-semibold text-destructive">
                    {stats.critical} project{stats.critical !== 1 ? 's' : ''} need{stats.critical === 1 ? 's' : ''} immediate attention
                  </p>
                  <p className="text-sm text-muted-foreground">
                    These projects haven't been worked on recently and may require urgent focus.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Project Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 items-start">
          {sortedProjects.map(project => (
            <ProjectCard
              key={project.id}
              project={project}
              onUpdate={updateProject}
              onDelete={deleteProject}
              onLogWork={logWork}
              onUndoWork={undoTodaysWork}
            />
          ))}
        </div>

        {/* Empty State */}
        {sortedProjects.length === 0 && (
          <Card className="text-center py-12">
            <CardContent className="space-y-4">
              <TrendingUp className="h-12 w-12 mx-auto text-muted-foreground/50" />
              <div>
                <h3 className="text-lg font-semibold mb-2">No active projects found</h3>
                <p className="text-muted-foreground mb-6">
                  Get started by creating your first project to track your work.
                </p>
                <Button
                  onClick={() => setShowAddForm(true)}
                  size="lg"
                  className="gap-2"
                >
                  <Plus className="h-5 w-5" />
                  Create Your First Project
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Add Project Modal */}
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