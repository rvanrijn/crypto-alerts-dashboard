import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Plus, Loader2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export function AddStrategyDialog({ onStrategyAdded }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [strategyTypes, setStrategyTypes] = useState([]);
  const [selectedType, setSelectedType] = useState(null);
  const [formData, setFormData] = useState({});

  useEffect(() => {
    if (open) {
      fetchStrategyTypes();
    }
  }, [open]);

  const fetchStrategyTypes = async () => {
    try {
      const response = await fetch('/api/strategies/types');
      const data = await response.json();
      setStrategyTypes(data.strategyTypes || []);
    } catch (error) {
      console.error('Failed to fetch strategy types:', error);
    }
  };

  const handleTypeChange = (typeId) => {
    const type = strategyTypes.find(t => t.type === typeId);
    setSelectedType(type);

    // Initialize form data with defaults
    const defaults = {};
    type.parameters.forEach(param => {
      defaults[param.name] = param.default;
    });
    setFormData(defaults);
  };

  const handleInputChange = (paramName, value) => {
    setFormData(prev => ({
      ...prev,
      [paramName]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('/api/strategies/manage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          strategyType: selectedType.type,
          params: formData
        })
      });

      if (!response.ok) {
        throw new Error('Failed to add strategy');
      }

      setOpen(false);
      setSelectedType(null);
      setFormData({});

      if (onStrategyAdded) {
        onStrategyAdded();
      }
    } catch (error) {
      console.error('Error adding strategy:', error);
      alert('Failed to add strategy. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Add Strategy
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Add New Trading Strategy</DialogTitle>
          <DialogDescription>
            Configure and add a new paper trading strategy to track.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <div className="space-y-4 py-4">
            {/* Strategy Type Selection */}
            <div className="space-y-2">
              <Label htmlFor="strategy-type">Strategy Type</Label>
              <Select onValueChange={handleTypeChange}>
                <SelectTrigger id="strategy-type">
                  <SelectValue placeholder="Select a strategy type" />
                </SelectTrigger>
                <SelectContent>
                  {strategyTypes.map(type => (
                    <SelectItem key={type.type} value={type.type}>
                      {type.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {selectedType && (
                <p className="text-sm text-muted-foreground">
                  {selectedType.description}
                </p>
              )}
            </div>

            {/* Dynamic Parameters */}
            {selectedType && selectedType.parameters.map(param => (
              <div key={param.name} className="space-y-2">
                <Label htmlFor={param.name}>
                  {param.name.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                </Label>

                {param.options ? (
                  <Select
                    value={formData[param.name]?.toString()}
                    onValueChange={(value) => handleInputChange(param.name, value)}
                  >
                    <SelectTrigger id={param.name}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {param.options.map(option => (
                        <SelectItem key={option} value={option}>
                          {option}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <Input
                    id={param.name}
                    type={param.type === 'number' ? 'number' : 'text'}
                    value={formData[param.name] || ''}
                    onChange={(e) => handleInputChange(param.name, e.target.value)}
                    min={param.min}
                    max={param.max}
                    required
                  />
                )}

                {param.min !== undefined && param.max !== undefined && (
                  <p className="text-xs text-muted-foreground">
                    Range: {param.min} - {param.max}
                  </p>
                )}
              </div>
            ))}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={!selectedType || loading}>
              {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Add Strategy
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
