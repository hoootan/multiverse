import React, { useState } from 'react';
import type { Project } from '@/types.js';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import { WorkLogDialog } from './WorkLogDialog';
import { 
  Clock, 
  Calendar, 
  Edit3, 
  Trash2,
  CheckCircle,
  AlertTriangle,
  PlayCircle,
  Timer,
  Target,
  Building2,
  User,
  MessageSquare,
  Save,
  X,
  Undo2,
  CheckCircle2
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface ProjectCardProps {
  project: Project;
  onUpdate: (project: Project) => void;
  onDelete: (id: string) => void;
  onLogWork: (id: string, hours?: number) => void;
  onUndoWork: (id: string) => void;
}

const ProjectCard: React.FC<ProjectCardProps> = ({ 
  project, 
  onUpdate, 
  onDelete, 
  onLogWork,
  onUndoWork
}) => {
  const [showNotes, setShowNotes] = useState(false);
  const [showWorkDialog, setShowWorkDialog] = useState(false);
  const [notes, setNotes] = useState(project.contextNotes || '');

  const daysSinceWorked = project.lastWorked 
    ? Math.floor((Date.now() - project.lastWorked.getTime()) / (1000 * 60 * 60 * 24))
    : null;

  const getHealthStatus = () => {
    if (!project.lastWorked) return { status: 'critical', color: 'destructive' };
    if (daysSinceWorked! > 7) return { status: 'critical', color: 'destructive' };
    if (daysSinceWorked! > 3) return { status: 'warning', color: 'yellow' };
    if (daysSinceWorked! <= 1) return { status: 'healthy', color: 'green' };
    return { status: 'active', color: 'blue' };
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'destructive';
      case 'high': return 'destructive';
      case 'medium': return 'secondary';
      case 'low': return 'outline';
      default: return 'secondary';
    }
  };

  const getHealthIcon = () => {
    const { status } = getHealthStatus();
    switch (status) {
      case 'critical':
        return <AlertTriangle className="h-4 w-4 text-red-500 dark:text-red-400" />;
      case 'warning':
        return <Clock className="h-4 w-4 text-amber-500 dark:text-amber-400" />;
      case 'healthy':
        return <CheckCircle className="h-4 w-4 text-emerald-500 dark:text-emerald-400" />;
      default:
        return <Clock className="h-4 w-4 text-sky-500 dark:text-sky-400" />;
    }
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

  const handleWorkLog = (hours: number) => {
    onLogWork(project.id, hours);
  };

  const quickLogWork = () => {
    onLogWork(project.id, 1);
  };

  const handleUndo = () => {
    onUndoWork(project.id);
  };

  const isWorkedToday = () => {
    return (project.todayHours || 0) > 0;
  };

  const isOverdue = project.deadline && new Date() > project.deadline;
  const { color } = getHealthStatus();
  const workedToday = isWorkedToday();

  return (
    <Card className={cn(
      "group transition-all duration-300 hover:shadow-lg hover:scale-[1.02] h-fit",
      color === 'destructive' && "border-red-200 bg-red-50/50 dark:border-red-900/50 dark:bg-red-950/20",
      color === 'yellow' && "border-amber-200 bg-amber-50/50 dark:border-amber-900/50 dark:bg-amber-950/20",
      color === 'green' && "border-emerald-200 bg-emerald-50/50 dark:border-emerald-900/50 dark:bg-emerald-950/20",
      color === 'blue' && "border-sky-200 bg-sky-50/50 dark:border-sky-900/50 dark:bg-sky-950/20"
    )}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-3 flex-1 min-w-0">
            <Avatar className="h-12 w-12 shrink-0">
              <AvatarFallback className={cn(
                "text-sm font-semibold",
                project.type === 'client' 
                  ? "bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300"
                  : "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300"
              )}>
                {project.type === 'client' ? (
                  <Building2 className="h-6 w-6" />
                ) : (
                  <User className="h-6 w-6" />
                )}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <div className="flex items-center space-x-2 mb-1">
                {getHealthIcon()}
                <h3 className="font-semibold text-lg truncate">{project.title}</h3>
                <Badge 
                  variant={getPriorityColor(project.priority) as any}
                  className="text-xs shrink-0"
                >
                  {project.priority}
                </Badge>
              </div>
              {project.clientName && (
                <p className="text-sm text-muted-foreground mb-1">
                  Client: {project.clientName}
                </p>
              )}
              <Badge 
                variant="outline" 
                className={cn(
                  "text-xs",
                  project.type === 'client' 
                    ? "border-purple-200 text-purple-700 bg-purple-50"
                    : "border-blue-200 text-blue-700 bg-blue-50"
                )}
              >
                {project.type}
              </Badge>
            </div>
          </div>
          
          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowNotes(!showNotes)}
              className="h-8 w-8 p-0"
            >
              <Edit3 className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onDelete(project.id)}
              className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {project.description && (
          <p className="text-sm text-muted-foreground line-clamp-2 mt-2">
            {project.description}
          </p>
        )}
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Progress Section */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-2 text-sm">
              <Target className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium">Progress</span>
            </div>
            <span className="text-sm font-semibold">{project.progress}%</span>
          </div>
          <Progress value={project.progress} className="h-2" />
        </div>

        <Separator />

        {/* Time and Status Info */}
        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center space-x-2">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <span className={cn(
                "font-medium",
                (!project.lastWorked || daysSinceWorked! > 3) && "text-destructive"
              )}>
                {formatLastWorked()}
              </span>
            </div>
          </div>
          
          {project.estimatedHours && (
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center space-x-2">
                <Timer className="h-4 w-4 text-muted-foreground" />
                <span>Time</span>
              </div>
              <span className="font-medium">
                {project.completedHours || 0}h / {project.estimatedHours}h
              </span>
            </div>
          )}
          
          {project.deadline && (
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center space-x-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span>Due</span>
              </div>
              <span className={cn(
                "font-medium",
                isOverdue && "text-destructive"
              )}>
                {project.deadline.toLocaleDateString()}
                {isOverdue && ' (Overdue)'}
              </span>
            </div>
          )}
        </div>

        {/* Tags */}
        {project.tags && project.tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {project.tags.map((tag) => (
              <Badge key={tag} variant="secondary" className="text-xs px-2 py-1">
                {tag}
              </Badge>
            ))}
          </div>
        )}

        {/* Notes Section */}
        {showNotes && (
          <div className="space-y-3 p-3 bg-muted/50 rounded-lg">
            <div className="flex items-center space-x-2">
              <MessageSquare className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">Context Notes</span>
            </div>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add context notes to help you jump back into this project..."
              className="min-h-[80px] resize-none"
            />
            <div className="flex gap-2">
              <Button size="sm" onClick={saveNotes}>
                <Save className="h-4 w-4 mr-1" />
                Save
              </Button>
              <Button size="sm" variant="outline" onClick={() => setShowNotes(false)}>
                <X className="h-4 w-4 mr-1" />
                Cancel
              </Button>
            </div>
          </div>
        )}

        {/* Context Notes Display */}
        {project.contextNotes && !showNotes && (
          <div className="p-3 bg-muted/30 rounded-lg border-l-4 border-primary/30">
            <p className="text-sm text-muted-foreground">{project.contextNotes}</p>
          </div>
        )}
      </CardContent>

      <CardFooter className="flex-col gap-3">
        {workedToday ? (
          <>
            <div className="w-full p-3 bg-emerald-50 dark:bg-emerald-950/30 rounded-lg border border-emerald-200 dark:border-emerald-800/50">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  <span className="text-sm font-medium text-emerald-700 dark:text-emerald-300">
                    Worked today: {project.todayHours}h
                  </span>
                </div>
                <Button
                  onClick={handleUndo}
                  size="sm"
                  variant="ghost"
                  className="h-8 px-2 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-100 dark:text-emerald-400 dark:hover:text-emerald-300 dark:hover:bg-emerald-900/30"
                >
                  <Undo2 className="h-4 w-4 mr-1" />
                  Undo
                </Button>
              </div>
            </div>
            <Button
              onClick={() => setShowWorkDialog(true)}
              className="w-full"
              variant="outline"
              size="lg"
            >
              <Timer className="h-5 w-5 mr-2" />
              Log More Hours
            </Button>
          </>
        ) : (
          <div className="w-full flex gap-2">
            <Button
              onClick={quickLogWork}
              className="flex-1"
              size="lg"
            >
              <PlayCircle className="h-5 w-5 mr-2" />
              Worked Today (1h)
            </Button>
            <Button
              onClick={() => setShowWorkDialog(true)}
              variant="outline"
              size="lg"
              className="px-3"
            >
              <Timer className="h-5 w-5" />
            </Button>
          </div>
        )}
      </CardFooter>

      {/* Work Log Dialog */}
      <WorkLogDialog
        isOpen={showWorkDialog}
        onClose={() => setShowWorkDialog(false)}
        onSubmit={handleWorkLog}
        projectTitle={project.title}
      />
    </Card>
  );
};

export default ProjectCard;