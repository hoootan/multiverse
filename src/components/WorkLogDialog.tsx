import React, { useState } from 'react';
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
import { Timer, Clock } from 'lucide-react';

interface WorkLogDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (hours: number, notes?: string) => void;
  projectTitle: string;
}

export function WorkLogDialog({ isOpen, onClose, onSubmit, projectTitle }: WorkLogDialogProps) {
  const [hours, setHours] = useState('1');
  const [notes, setNotes] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const hoursNum = parseFloat(hours);
    if (hoursNum > 0 && hoursNum <= 24) {
      onSubmit(hoursNum, notes.trim() || undefined);
      setHours('1');
      setNotes('');
      onClose();
    }
  };

  const quickHours = [0.5, 1, 2, 4];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Timer className="h-5 w-5" />
            Log Work Time
          </DialogTitle>
          <DialogDescription>
            How much time did you spend on <strong>{projectTitle}</strong> today?
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="hours">Hours worked</Label>
            <Input
              id="hours"
              type="number"
              min="0.1"
              max="24"
              step="0.1"
              value={hours}
              onChange={(e) => setHours(e.target.value)}
              placeholder="1.0"
            />
          </div>

          {/* Quick hour buttons */}
          <div className="space-y-2">
            <Label>Quick select:</Label>
            <div className="flex gap-2">
              {quickHours.map((hour) => (
                <Button
                  key={hour}
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setHours(hour.toString())}
                  className="flex-1"
                >
                  {hour}h
                </Button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes (optional)</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="What did you work on?"
              rows={2}
            />
          </div>

          <div className="flex gap-3 pt-4">
            <Button type="submit" className="flex-1">
              <Clock className="h-4 w-4 mr-2" />
              Log Work
            </Button>
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}