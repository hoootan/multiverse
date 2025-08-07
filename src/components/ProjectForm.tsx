import React, { useState } from 'react';
import type { Project, ProjectType, PriorityLevel } from '@/types.js';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import { 
  Building2, 
  User, 
  Calendar, 
  Target, 
  Timer, 
  Hash,
  AlertCircle,
  X
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface ProjectFormProps {
  onSubmit: (project: Omit<Project, 'id' | 'createdAt'>) => void;
  onCancel: () => void;
}

const ProjectForm: React.FC<ProjectFormProps> = ({ onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    title: '',
    type: 'client' as ProjectType,
    priority: 'medium' as PriorityLevel,
    description: '',
    clientName: '',
    deadline: '',
    estimatedHours: '',
    progress: 0,
    contextNotes: '',
    tagInput: '',
  });
  
  const [tags, setTags] = useState<string[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.title.trim()) {
      newErrors.title = 'Project title is required';
    }
    
    if (formData.type === 'client' && !formData.clientName.trim()) {
      newErrors.clientName = 'Client name is required for client projects';
    }
    
    if (formData.estimatedHours && isNaN(Number(formData.estimatedHours))) {
      newErrors.estimatedHours = 'Estimated hours must be a valid number';
    }
    
    if (formData.deadline) {
      const deadlineDate = new Date(formData.deadline);
      if (deadlineDate <= new Date()) {
        newErrors.deadline = 'Deadline must be in the future';
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    const project = {
      title: formData.title.trim(),
      type: formData.type,
      priority: formData.priority,
      status: 'active' as const,
      description: formData.description.trim() || undefined,
      clientName: formData.clientName.trim() || undefined,
      deadline: formData.deadline ? new Date(formData.deadline) : undefined,
      estimatedHours: formData.estimatedHours ? parseInt(formData.estimatedHours) : undefined,
      completedHours: 0,
      progress: formData.progress,
      contextNotes: formData.contextNotes.trim() || undefined,
      tags,
      urgencyLevel: 'medium' as const,
      workSessions: [],
      todayHours: 0,
    };

    onSubmit(project);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const addTag = () => {
    const tag = formData.tagInput.trim().toLowerCase();
    if (tag && !tags.includes(tag)) {
      setTags(prev => [...prev, tag]);
      setFormData(prev => ({ ...prev, tagInput: '' }));
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags(prev => prev.filter(tag => tag !== tagToRemove));
  };

  const handleTagKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addTag();
    }
  };

  const getPriorityColor = (priority: PriorityLevel) => {
    switch (priority) {
      case 'critical': return 'destructive';
      case 'high': return 'destructive';
      case 'medium': return 'secondary';
      case 'low': return 'outline';
    }
  };

  return (
    <Dialog open={true} onOpenChange={onCancel}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">Create New Project</DialogTitle>
          <DialogDescription>
            Add a new project to track your work and monitor progress.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6 pt-4">
          {/* Basic Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Basic Information</h3>
            
            <div className="space-y-2">
              <Label htmlFor="title">Project Title *</Label>
              <Input
                id="title"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="Enter project name..."
                className={cn(errors.title && "border-destructive")}
              />
              {errors.title && (
                <div className="flex items-center gap-2 text-sm text-destructive">
                  <AlertCircle className="h-4 w-4" />
                  {errors.title}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Project Type</Label>
                <Select 
                  value={formData.type} 
                  onValueChange={(value: ProjectType) => 
                    setFormData(prev => ({ ...prev, type: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="client">
                      <div className="flex items-center gap-2">
                        <Building2 className="h-4 w-4" />
                        Client Work
                      </div>
                    </SelectItem>
                    <SelectItem value="personal">
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4" />
                        Personal Project
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Priority Level</Label>
                <Select 
                  value={formData.priority} 
                  onValueChange={(value: PriorityLevel) => 
                    setFormData(prev => ({ ...prev, priority: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">
                      <Badge variant={getPriorityColor('low')} className="text-xs">Low</Badge>
                    </SelectItem>
                    <SelectItem value="medium">
                      <Badge variant={getPriorityColor('medium')} className="text-xs">Medium</Badge>
                    </SelectItem>
                    <SelectItem value="high">
                      <Badge variant={getPriorityColor('high')} className="text-xs">High</Badge>
                    </SelectItem>
                    <SelectItem value="critical">
                      <Badge variant={getPriorityColor('critical')} className="text-xs">Critical</Badge>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {formData.type === 'client' && (
              <div className="space-y-2">
                <Label htmlFor="clientName">Client Name *</Label>
                <Input
                  id="clientName"
                  name="clientName"
                  value={formData.clientName}
                  onChange={handleChange}
                  placeholder="Enter client name..."
                  className={cn(errors.clientName && "border-destructive")}
                />
                {errors.clientName && (
                  <div className="flex items-center gap-2 text-sm text-destructive">
                    <AlertCircle className="h-4 w-4" />
                    {errors.clientName}
                  </div>
                )}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Brief description of the project..."
                rows={3}
              />
            </div>
          </div>

          <Separator />

          {/* Timeline & Progress */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <Target className="h-5 w-5" />
              Timeline & Progress
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="deadline">Deadline (Optional)</Label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="deadline"
                    name="deadline"
                    type="date"
                    value={formData.deadline}
                    onChange={handleChange}
                    className={cn("pl-10", errors.deadline && "border-destructive")}
                  />
                </div>
                {errors.deadline && (
                  <div className="flex items-center gap-2 text-sm text-destructive">
                    <AlertCircle className="h-4 w-4" />
                    {errors.deadline}
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="estimatedHours">Estimated Hours</Label>
                <div className="relative">
                  <Timer className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="estimatedHours"
                    name="estimatedHours"
                    type="number"
                    min="1"
                    value={formData.estimatedHours}
                    onChange={handleChange}
                    placeholder="Total hours estimate"
                    className={cn("pl-10", errors.estimatedHours && "border-destructive")}
                  />
                </div>
                {errors.estimatedHours && (
                  <div className="flex items-center gap-2 text-sm text-destructive">
                    <AlertCircle className="h-4 w-4" />
                    {errors.estimatedHours}
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-3">
              <Label>Initial Progress: {formData.progress}%</Label>
              <Progress value={formData.progress} className="h-3" />
              <Input
                type="range"
                min="0"
                max="100"
                value={formData.progress}
                onChange={(e) => setFormData(prev => ({ 
                  ...prev, 
                  progress: parseInt(e.target.value) 
                }))}
                className="w-full"
              />
            </div>
          </div>

          <Separator />

          {/* Tags & Organization */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <Hash className="h-5 w-5" />
              Tags & Organization
            </h3>

            <div className="space-y-2">
              <Label htmlFor="tagInput">Add Tags</Label>
              <div className="flex gap-2">
                <Input
                  id="tagInput"
                  name="tagInput"
                  value={formData.tagInput}
                  onChange={handleChange}
                  onKeyPress={handleTagKeyPress}
                  placeholder="Type a tag and press Enter..."
                  className="flex-1"
                />
                <Button type="button" variant="outline" onClick={addTag}>
                  Add
                </Button>
              </div>
              {tags.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-2">
                  {tags.map((tag) => (
                    <Badge key={tag} variant="secondary" className="gap-1">
                      {tag}
                      <button
                        type="button"
                        onClick={() => removeTag(tag)}
                        className="hover:text-destructive"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="contextNotes">Context Notes</Label>
              <Textarea
                id="contextNotes"
                name="contextNotes"
                value={formData.contextNotes}
                onChange={handleChange}
                placeholder="Any notes to help you get started or remember context..."
                rows={3}
              />
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex gap-3 pt-6 border-t">
            <Button type="submit" className="flex-1" size="lg">
              Create Project
            </Button>
            <Button 
              type="button" 
              variant="outline" 
              onClick={onCancel}
              size="lg"
              className="flex-1"
            >
              Cancel
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default ProjectForm;