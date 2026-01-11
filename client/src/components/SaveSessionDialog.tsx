import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { useCreateSession, formatDuration } from "@/hooks/use-sessions";
import { Check, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

interface SaveSessionDialogProps {
  isOpen: boolean;
  onClose: () => void;
  durationMs: number;
  startTime: Date;
  endTime: Date;
  onReset: () => void;
}

export function SaveSessionDialog({ isOpen, onClose, durationMs, startTime, endTime, onReset }: SaveSessionDialogProps) {
  const [label, setLabel] = useState("");
  const createSession = useCreateSession();
  const { toast } = useToast();

  useEffect(() => {
    if (isOpen) {
      setLabel(""); // Reset label when opening
    }
  }, [isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim()) return;

    createSession.mutate({
      label: label.trim(),
      durationMs,
      startTime,
      endTime,
    }, {
      onSuccess: () => {
        toast({
          title: "Session Saved",
          description: "Your session has been recorded.",
        });
        onReset();
        onClose();
      },
      onError: (error) => {
        toast({
          variant: "destructive",
          title: "Error",
          description: error.message,
        });
      }
    });
  };

  const handleDiscard = () => {
    onReset();
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50"
            onClick={onClose}
          />
          
          {/* Dialog */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", duration: 0.4 }}
            className="fixed inset-x-4 top-1/2 z-50 -translate-y-1/2 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 grid max-w-lg gap-4 border bg-card p-6 shadow-2xl duration-200 rounded-3xl"
          >
            <div className="flex flex-col space-y-2 text-center sm:text-left">
              <h2 className="text-2xl font-bold tracking-tight">Save Session</h2>
              <div className="space-y-1">
                <p className="text-muted-foreground">
                  Focus duration: <span className="font-mono text-primary font-bold">{formatDuration(durationMs)}</span>
                </p>
                <p className="text-xs text-muted-foreground/80">
                  Time: {format(startTime, "h:mm a")} - {format(endTime, "h:mm a")}
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="grid gap-6 py-4">
              <div className="space-y-2">
                <Input
                  autoFocus
                  placeholder="e.g. Deep Work, Meditation, Sprint"
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  className="text-center font-medium"
                />
              </div>
              
              <div className="flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2 gap-2">
                <Button 
                  type="button" 
                  variant="ghost" 
                  onClick={handleDiscard}
                  className="w-full sm:w-auto"
                >
                  <X className="mr-2 h-4 w-4" /> Discard
                </Button>
                <Button 
                  type="submit" 
                  disabled={createSession.isPending || !label.trim()}
                  className="w-full sm:w-auto bg-primary text-primary-foreground"
                >
                  {createSession.isPending ? "Saving..." : (
                    <>
                      <Check className="mr-2 h-4 w-4" /> Save to History
                    </>
                  )}
                </Button>
              </div>
            </form>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
