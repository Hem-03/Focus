import React, { useState, useEffect, useRef } from "react";
import { formatDuration } from "@/hooks/use-sessions";
import { HistoryList } from "@/components/HistoryList";
import { SaveSessionDialog } from "@/components/SaveSessionDialog";
import { Button } from "@/components/ui/button";
import { Play, Pause, Square, History as HistoryIcon, Maximize2, Minimize2, Sun, Moon } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

export default function Home() {
  const [isRunning, setIsRunning] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    if (typeof window !== "undefined") {
      return document.documentElement.classList.contains("dark");
    }
    return false;
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [isDarkMode]);

  const toggleTheme = () => setIsDarkMode(!isDarkMode);
  
  const startTimeRef = useRef<number | null>(null);
  const intervalRef = useRef<number | null>(null);
  const accumulatedTimeRef = useRef(0);

  // Timer logic
  useEffect(() => {
    if (isRunning) {
      startTimeRef.current = Date.now();
      intervalRef.current = window.setInterval(() => {
        const now = Date.now();
        const sessionTime = now - (startTimeRef.current || now);
        setElapsedTime(accumulatedTimeRef.current + sessionTime);
      }, 10); // Update frequently for smooth milliseconds
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      accumulatedTimeRef.current = elapsedTime;
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning]);

  const [startTime, setStartTime] = useState<Date | null>(null);

  const handleStart = () => {
    setStartTime(new Date());
    setIsRunning(true);
  };

  const handlePause = () => setIsRunning(false);

  const handleStop = () => {
    setIsRunning(false);
    setShowSaveDialog(true);
  };

  const handleReset = () => {
    setIsRunning(false);
    setElapsedTime(0);
    setStartTime(null);
    accumulatedTimeRef.current = 0;
  };

  // Only show full screen mode when running and time > 0
  const isFullScreen = isRunning;

  return (
    <div className={cn(
      "min-h-screen transition-colors duration-700 ease-in-out relative overflow-hidden",
      isFullScreen ? "bg-black text-white" : "bg-background text-foreground"
    )}>
      {/* Background Decoration */}
      {!isFullScreen && (
        <div className="absolute top-[-10%] right-[-10%] w-[50vh] h-[50vh] bg-primary/5 rounded-full blur-3xl -z-10" />
      )}

      <div className="max-w-md mx-auto h-screen flex flex-col relative px-6">
        
        {/* Header - Hides in fullscreen */}
        <motion.header 
          className="py-6 flex justify-between items-center"
          animate={{ opacity: isFullScreen ? 0 : 1, y: isFullScreen ? -50 : 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight">Focus</h1>
          </div>
          <div className="flex items-center gap-2">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={toggleTheme}
              className="rounded-full hover:bg-secondary"
            >
              {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </Button>
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => setShowHistory(!showHistory)}
              className="rounded-full hover:bg-secondary"
            >
              <HistoryIcon className="w-5 h-5" />
            </Button>
          </div>
        </motion.header>

        {/* Main Timer Display */}
        <main className="flex-1 flex flex-col items-center justify-center relative z-10">
          <motion.div 
            layout 
            className="flex flex-col items-center justify-center w-full"
            animate={{ scale: isFullScreen ? 1.2 : 1 }}
            transition={{ type: "spring", bounce: 0.2, duration: 0.8 }}
          >
            {/* The Timer */}
            <div 
              className={cn(
                "tabular-nums font-mono font-bold tracking-tighter transition-colors duration-500 select-none",
                // Responsive sizing
                isFullScreen 
                  ? "text-[18vw] sm:text-[8rem] text-primary drop-shadow-[0_0_30px_rgba(var(--primary),0.3)]" 
                  : "text-[15vw] sm:text-[5rem] text-foreground"
              )}
            >
              {formatDuration(elapsedTime)}
            </div>
            
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: isFullScreen ? 1 : 0 }}
              className="text-white/50 text-sm uppercase tracking-[0.3em] mt-4 font-medium"
            >
              Focus Mode
            </motion.p>
          </motion.div>
        </main>

        {/* Controls - Always visible but styled differently */}
        <motion.div 
          className="pb-12 pt-8 flex flex-col items-center gap-8"
          animate={{ y: isFullScreen ? 0 : 0 }}
        >
          <div className="flex items-center gap-6">
            <AnimatePresence mode="wait">
              {!isRunning ? (
                // Start Button
                <motion.div
                  key="start"
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.8, opacity: 0 }}
                >
                  <Button 
                    size="giant" 
                    variant="default"
                    onClick={handleStart}
                    className={cn(
                      "shadow-xl hover:scale-105 active:scale-95 transition-all duration-300",
                      "bg-primary text-primary-foreground"
                    )}
                  >
                    <Play className="w-10 h-10 ml-1 fill-current" />
                  </Button>
                </motion.div>
              ) : (
                // Stop/Pause Controls
                <motion.div
                  key="controls"
                  className="flex items-center gap-8"
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.8, opacity: 0 }}
                >
                  <Button 
                    size="lg" 
                    variant="secondary"
                    onClick={handlePause}
                    className="h-20 w-20 rounded-full bg-white/10 text-white hover:bg-white/20 border-0 backdrop-blur-md"
                  >
                    <Pause className="w-8 h-8 fill-current" />
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Secondary Actions (Reset/Save) - Hide while running */}
          <motion.div 
            className="flex gap-4"
            animate={{ 
              opacity: isRunning ? 0 : 1,
              height: isRunning ? 0 : 'auto',
              pointerEvents: isRunning ? 'none' : 'auto'
            }}
          >
            {elapsedTime > 0 && (
              <>
                <Button variant="ghost" className="rounded-full px-6" onClick={handleReset}>
                  Reset
                </Button>
                <Button variant="outline" className="rounded-full px-8 border-2" onClick={handleStop}>
                  <Square className="w-4 h-4 mr-2 fill-current" /> Finish
                </Button>
              </>
            )}
          </motion.div>
        </motion.div>

        {/* History Overlay Drawer */}
        <AnimatePresence>
          {showHistory && !isFullScreen && (
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="absolute inset-0 bg-background z-20 flex flex-col"
            >
              <div className="p-6 border-b flex justify-between items-center bg-background/80 backdrop-blur-md sticky top-0 z-10">
                <h2 className="text-xl font-bold">History</h2>
                <Button variant="ghost" size="icon" onClick={() => setShowHistory(false)}>
                  <Minimize2 className="w-5 h-5" />
                </Button>
              </div>
              <div className="flex-1 overflow-y-auto p-6">
                <HistoryList />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Save Dialog */}
        <SaveSessionDialog 
          isOpen={showSaveDialog} 
          onClose={() => setShowSaveDialog(false)}
          durationMs={elapsedTime}
          startTime={startTime || new Date()}
          endTime={new Date()}
          onReset={handleReset}
        />
      </div>
    </div>
  );
}
