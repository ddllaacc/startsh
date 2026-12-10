import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Welcome } from './components/Welcome';
import { PickTeam } from './components/PickTeam';
import { HotTake } from './components/HotTake';
import { FillInBlank } from './components/FillInBlank';
import { ShareSummary } from './components/ShareSummary';
import { Thanks } from './components/Thanks';
import { BoxBreathing } from './components/BoxBreathing';
import { Toaster } from './components/ui/toaster';
import { Calendar } from './components/ui/calendar';
import { dateFromKey, dateKey, getDailyChallengeForDate, initialEdition, reviewWeek } from './utils/dailyData';
import poopEmoji from 'figma:asset/7114f84555e2e50e87b69cc8f921755e7a5edab9.png';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState(0);
  const [team, setTeam] = useState<string | null>(null);
  const [hotTake, setHotTake] = useState<'AGREE' | 'DISAGREE' | null>(null);
  const [completionTime, setCompletionTime] = useState<number | 'fail'>(0);
  const [isDebugMode, setIsDebugMode] = useState(() => {
    return localStorage.getItem('startsh_debug_mode') === 'true';
  });
  const [today, setToday] = useState(() => new Date());
  const [qaDate, setQaDate] = useState<Date>(() =>
    isDebugMode ? dateFromKey(initialEdition(today, new URLSearchParams(window.location.search).get('edition'))) : today);
  const selectedDate = isDebugMode ? qaDate : today;
  useEffect(() => {
    const syncToday = () => {
      const now = new Date();
      if (dateKey(now) !== dateKey(today)) {
        setToday(now);
        if (!isDebugMode) {
          setCurrentScreen(0);
          setTeam(null);
          setHotTake(null);
          setCompletionTime(0);
        }
      }
    };
    syncToday();
    const id = window.setInterval(syncToday, 15_000);
    document.addEventListener('visibilitychange', syncToday);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', syncToday);
    };
  }, [today, isDebugMode]);
  const selectEdition = (edition: string) => {
    if (!isDebugMode) return;
    const next = new URL(window.location.href);
    next.searchParams.set('edition', edition);
    window.history.replaceState(null, '', next);
    setQaDate(dateFromKey(edition));
    setTeam(null);
    setHotTake(null);
    setCompletionTime(0);
    setCurrentScreen(0);
  };
  const [showCalendar, setShowCalendar] = useState(false);

  // Get daily challenge data for selected date
  const dailyChallenge = useMemo(() => {
    return getDailyChallengeForDate(selectedDate);
  }, [selectedDate]);

  // Match the preview shell on mobile browser chrome.
  useEffect(() => {
    // Set theme color to black
    let themeColor = document.querySelector('meta[name="theme-color"]');
    if (!themeColor) {
      themeColor = document.createElement('meta');
      themeColor.setAttribute('name', 'theme-color');
      document.head.appendChild(themeColor);
    }
    themeColor.setAttribute('content', '#000000');

    // Set viewport meta tag with proper config
    let viewport = document.querySelector('meta[name="viewport"]');
    if (!viewport) {
      viewport = document.createElement('meta');
      viewport.setAttribute('name', 'viewport');
      document.head.appendChild(viewport);
    }
    viewport.setAttribute('content', 'width=device-width, initial-scale=1, viewport-fit=cover');

    // Set iOS status bar style to black
    let statusBarStyle = document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]');
    if (!statusBarStyle) {
      statusBarStyle = document.createElement('meta');
      statusBarStyle.setAttribute('name', 'apple-mobile-web-app-status-bar-style');
      document.head.appendChild(statusBarStyle);
    }
    statusBarStyle.setAttribute('content', 'black');

    // Enable standalone mode
    let capable = document.querySelector('meta[name="apple-mobile-web-app-capable"]');
    if (!capable) {
      capable = document.createElement('meta');
      capable.setAttribute('name', 'apple-mobile-web-app-capable');
      document.head.appendChild(capable);
    }
    capable.setAttribute('content', 'yes');

    // Set apple touch icon using the poop emoji image
    let appleTouchIcon = document.querySelector('link[rel="apple-touch-icon"]');
    if (!appleTouchIcon) {
      appleTouchIcon = document.createElement('link');
      appleTouchIcon.setAttribute('rel', 'apple-touch-icon');
      document.head.appendChild(appleTouchIcon);
    }
    appleTouchIcon.setAttribute('href', poopEmoji);

    // Set regular favicon
    let favicon = document.querySelector('link[rel="icon"]');
    if (!favicon) {
      favicon = document.createElement('link');
      favicon.setAttribute('rel', 'icon');
      document.head.appendChild(favicon);
    }
    favicon.setAttribute('href', poopEmoji);

    // Set app title
    document.title = 'Startsh / Phosphor';


  }, []);

  const enableDebugMode = () => {
    if (!isDebugMode) setQaDate(today);
    setIsDebugMode(true);
    localStorage.setItem('startsh_debug_mode', 'true');
  };

  const disableDebugMode = () => {
    setIsDebugMode(false);
    localStorage.removeItem('startsh_debug_mode');
    const next = new URL(window.location.href);
    next.searchParams.delete('edition');
    next.searchParams.delete('review');
    window.history.replaceState(null, '', next);
    setShowCalendar(false);
    setCurrentScreen(0);
    setTeam(null);
    setHotTake(null);
    setCompletionTime(0);
  };

  const handleDatePrevious = () => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() - 1);
    setQaDate(newDate);
  };

  const handleDateNext = () => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + 1);
    setQaDate(newDate);
  };

  const handleDateClick = () => {
    setShowCalendar(true);
  };

  const navigateToScreen = (screenIndex: number) => {
    setCurrentScreen(screenIndex);
  };

  const navigateBack = () => {
    if (currentScreen > 0) {
      setCurrentScreen(currentScreen - 1);
    }
  };

  const navigateForward = () => {
    if (currentScreen < screens.length - 1) {
      setCurrentScreen(currentScreen + 1);
    }
  };

  const handleNavigateHome = () => {
    setTeam(null);
    setHotTake(null);
    setCompletionTime(0);
    setCurrentScreen(0);
  };
  const advanceFrom = (from: number, to: number) => {
    setCurrentScreen(current => current === from ? to : current);
  };

  const handleWelcomeStart = () => {
    if (!dailyChallenge) return;
    if (isDebugMode) {
      setCurrentScreen(1);
    } else {
      setTimeout(() => advanceFrom(0, 1), 300);
    }
  };

  const handleTeamSelect = (selectedTeam: string) => {
    setTeam(selectedTeam);
    if (isDebugMode) {
      setCurrentScreen(2);
    } else {
      setTimeout(() => advanceFrom(1, 2), 300);
    }
  };

  const handleHotTakeSelect = (selection: 'AGREE' | 'DISAGREE') => {
    setHotTake(selection);
    if (isDebugMode) {
      setCurrentScreen(3);
    } else {
      setTimeout(() => advanceFrom(2, 3), 300);
    }
  };

  const handleFillInBlankComplete = (time: number | 'fail') => {
    setCompletionTime(time);
    if (isDebugMode) {
      setCurrentScreen(4);
    } else {
      setTimeout(() => advanceFrom(3, 4), 300);
    }
  };

  const handleShareComplete = () => {
    if (!isDebugMode) {
      setTimeout(() => advanceFrom(4, 5), 300);
    }
  };

  const handleThanksComplete = () => {
    if (!isDebugMode) {
      setTimeout(() => advanceFrom(5, 6), 300);
    }
  };

  const goToBoxBreathing = () => {
    setCurrentScreen(6);
  };

  const screens = [
    <Welcome 
      onStart={handleWelcomeStart}
      startDisabled={!dailyChallenge}
      editionNote={!dailyChallenge ? (isDebugMode ? 'No edition for this date.' : 'Today’s edition isn’t available yet.') : undefined}
      reviewEditions={isDebugMode ? reviewWeek.map(item => item.date) : undefined}
      onSelectEdition={selectEdition}
      onTerminalClick={goToBoxBreathing}
      isDebugMode={isDebugMode}
      onEnableDebugMode={enableDebugMode}
      onDisableDebugMode={disableDebugMode}
      selectedDate={selectedDate}
      onDateChange={setQaDate}
      onDatePrevious={handleDatePrevious}
      onDateNext={handleDateNext}
      onDateClick={handleDateClick}
      showCalendar={showCalendar}
      onCloseCalendar={() => setShowCalendar(false)}
    />,
    <PickTeam 
      onSelect={handleTeamSelect} 
      selectedTeam={team}
      team1={dailyChallenge?.teams.team1 || 'Team 1'}
      team2={dailyChallenge?.teams.team2 || 'Team 2'}
      onNavigateHome={handleNavigateHome} 
      onTerminalClick={goToBoxBreathing}
      isDebugMode={isDebugMode}
      onNavigateBack={navigateBack}
      onNavigateForward={navigateForward}
      selectedDate={selectedDate}
      onDatePrevious={handleDatePrevious}
      onDateNext={handleDateNext}
      onDateClick={handleDateClick}
    />,
    <HotTake 
      onSelect={handleHotTakeSelect} 
      selectedTake={hotTake}
      hotTakeText={dailyChallenge?.hotTake || 'No challenge available'}
      onNavigateHome={handleNavigateHome} 
      onTerminalClick={goToBoxBreathing}
      isDebugMode={isDebugMode}
      onNavigateBack={navigateBack}
      onNavigateForward={navigateForward}
      selectedDate={selectedDate}
      onDatePrevious={handleDatePrevious}
      onDateNext={handleDateNext}
      onDateClick={handleDateClick}
    />,
    <FillInBlank 
      onComplete={handleFillInBlankComplete}
      category={dailyChallenge?.puzzle.category || 'Puzzle'}
      answer={dailyChallenge?.puzzle.answer || ''}
      difficulty={dailyChallenge?.puzzle.difficulty || 'medium'}
      editionKey={dateKey(selectedDate)}
      onNavigateHome={handleNavigateHome} 
      onTerminalClick={goToBoxBreathing}
      isDebugMode={isDebugMode}
      onNavigateBack={navigateBack}
      onNavigateForward={navigateForward}
      selectedDate={selectedDate}
      onDatePrevious={handleDatePrevious}
      onDateNext={handleDateNext}
      onDateClick={handleDateClick}
    />,
    <ShareSummary 
      team={team!} 
      hotTake={hotTake!} 
      completionTime={completionTime} 
      onComplete={handleShareComplete} 
      onNavigateHome={handleNavigateHome} 
      onTerminalClick={goToBoxBreathing}
      isDebugMode={isDebugMode}
      onNavigateBack={navigateBack}
      onNavigateForward={navigateForward}
      selectedDate={selectedDate}
      onDatePrevious={handleDatePrevious}
      onDateNext={handleDateNext}
      onDateClick={handleDateClick}
    />,
    <Thanks 
      onComplete={handleThanksComplete} 
      onNavigateHome={handleNavigateHome} 
      onTerminalClick={goToBoxBreathing}
      isDebugMode={isDebugMode}
      onNavigateBack={navigateBack}
      onNavigateForward={navigateForward}
      selectedDate={selectedDate}
      onDatePrevious={handleDatePrevious}
      onDateNext={handleDateNext}
      onDateClick={handleDateClick}
    />,
    <BoxBreathing 
      onNavigateHome={handleNavigateHome} 
      onTerminalClick={goToBoxBreathing}
      isDebugMode={isDebugMode}
      onNavigateBack={navigateBack}
      onNavigateForward={navigateForward}
      selectedDate={selectedDate}
      onDatePrevious={handleDatePrevious}
      onDateNext={handleDateNext}
      onDateClick={handleDateClick}
    />
  ];

  return (
    <>
      <main className="device-screen" data-mode={currentScreen} aria-label="Startsh">
        <div className="display-status">
          <button type="button" className="status-home" aria-label="Startsh home" onClick={handleNavigateHome}><i aria-hidden="true"/> STARTSH / DAILY</button>
          <span>{['READY','TEAM SELECT','HOT TAKE','TITLE PUZZLE','RECEIPT','END OF PROGRAM','BREATHING MODE'][currentScreen]}</span>
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            key={currentScreen === 0 ? (isDebugMode ? 'qa-home' : 'daily-home') : currentScreen + ':' + dateKey(selectedDate)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="game-stage"
            data-hover={currentScreen >= 1 && currentScreen <= 3 ? 'idle' : undefined}
            onPointerMove={event => {
              const stage = event.currentTarget;
              if (event.pointerType === 'mouse' && stage.dataset.hover === 'idle') {
                stage.dataset.hover = 'ready';
              }
            }}
            onPointerDown={event => {
              if (event.pointerType !== 'mouse' && event.currentTarget.dataset.hover) {
                event.currentTarget.dataset.hover = 'idle';
              }
            }}
          >
            {screens[currentScreen]}
          </motion.div>
        </AnimatePresence>
      </main>
      <Toaster />
      
      {/* Global Calendar Picker Modal */}
      <AnimatePresence>
        {showCalendar && (
          <>
            {/* Dark veil overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.8 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black z-[100]"
              onClick={() => setShowCalendar(false)}
            />
            
            {/* Calendar Modal */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="fixed inset-0 flex items-center justify-center z-[101] px-4"
            >
              <div className="bg-black border-4 border-[#ff0000] p-6">
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={(date) => {
                    if (date) {
                      setQaDate(date);
                      setShowCalendar(false);
                    }
                  }}
                  className="text-white"
                />
                <button
                  onClick={() => setShowCalendar(false)}
                  className="w-full mt-4 border-2 border-white bg-black p-3 text-white tracking-wider transition-all hover:bg-white hover:text-black active:scale-95"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
