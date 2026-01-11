import React from "react";
import { useSessions, useDeleteSession, formatDurationSimple } from "@/hooks/use-sessions";
import { formatDistanceToNow, format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { Trash2, Clock, Calendar } from "lucide-react";
import { Button } from "./ui/button";

export function HistoryList() {
  const { data: sessions, isLoading, error } = useSessions();
  const deleteSession = useDeleteSession();

  if (isLoading) {
    return (
      <div className="space-y-4 animate-pulse">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-20 bg-muted rounded-2xl" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 text-center text-muted-foreground bg-destructive/5 rounded-2xl border border-destructive/10">
        Failed to load history
      </div>
    );
  }

  if (!sessions?.length) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center space-y-4 opacity-50">
        <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
          <Clock className="w-8 h-8 text-muted-foreground" />
        </div>
        <p className="text-muted-foreground">No sessions yet. Start the timer!</p>
      </div>
    );
  }

  // Sort by newest first
  const sortedSessions = [...sessions].sort((a, b) => (b.id - a.id));

  return (
    <div className="space-y-3 pb-24">
      <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-wider px-2 mb-4">Recent Sessions</h3>
      <AnimatePresence mode="popLayout">
        {sortedSessions.map((session) => (
          <motion.div
            key={session.id}
            layout
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="group relative bg-card hover:bg-card/50 border border-border/40 rounded-2xl p-4 transition-colors overflow-hidden"
          >
            <div className="flex justify-between items-center relative z-10">
              <div className="flex flex-col">
                <span className="font-bold text-lg text-foreground">{session.label}</span>
                <div className="flex flex-col gap-0.5">
                  <span className="text-xs text-muted-foreground font-medium flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {format(new Date(session.startTime), "h:mm a")} - {format(new Date(session.endTime), "h:mm a")}
                  </span>
                  <span className="text-[10px] text-muted-foreground/60 uppercase tracking-tighter">
                    {formatDistanceToNow(new Date(session.createdAt || Date.now()), { addSuffix: true })}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <span className="font-mono text-lg font-medium text-primary">
                  {formatDurationSimple(session.durationMs)}
                </span>
                
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={() => deleteSession.mutate(session.id)}
                  disabled={deleteSession.isPending}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
            
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-primary/0 via-primary/20 to-primary/0" />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
