'use client';

import { useEffect, useMemo, useState, useRef } from 'react';
import {
  playSound,
  preloadSounds,
  SOUNDS,
  playLoopingSound,
  toggleMute,
  playTimedSoundSequence,
  cancelTimedSoundSequence,
} from '@/utils/sound';
import {
  Container,
  Grid,
  Modal,
  Stack,
  Text,
  Title,
  Box,
  Paper,
  Button,
  Flex,
} from '@mantine/core';
import JeopardyBoard from './JeopardyBoard';
import ControlPanel from './ControlPanel';
import Scoreboard from './Scoreboard';
import ThemeSelector from './ThemeSelector';
import type { Category, GameData, GameState, Team } from '@/types/game';
import dataJson from '@/data/questions.json';
import teamsJson from '@/data/teams.json';
import styles from '@/styles/JeopardyPage.module.scss';
import '@/styles/themes.css';

export default function JeopardyPage() {
  // State to track if sound is playing, if it's muted, and if the initial timer has completed
  const [isSoundPlaying, setIsSoundPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [initialTimerCompleted, setInitialTimerCompleted] = useState(false);
  const [timerProgress, setTimerProgress] = useState(0); // 0 to 100 for progress bar
  const [currentTheme, setCurrentTheme] = useState('default');
  
  // Ref to store interval IDs for cleanup
  const progressIntervalRef = useRef<number | null>(null);
  // Preload sounds when component mounts
  useEffect(() => {
    preloadSounds();
    // Try to play game board sound in a loop when the component mounts
  }, []);

  // Function to handle theme change
  const handleThemeChange = (theme: string) => {
    setCurrentTheme(theme);
    // Theme application is now handled in ThemeSelector component
  };

  // Function to toggle sound on/off
  const handleToggleSound = () => {
    if (!isSoundPlaying) {
      // If sound is not playing, start it
      playLoopingSound(SOUNDS.GAME_BOARD, 0.1);
      setIsSoundPlaying(true);
    } else {
      // If sound is playing, toggle mute state
      const newMuteState = toggleMute();
      setIsMuted(newMuteState);
    }
  };

  // Function to handle steal button click
  const handleSteal = () => {
    // Only proceed if the initial timer has completed
    if (!initialTimerCompleted) return;

    // Cancel any existing sequence first (this effectively resets it)
    cancelTimedSoundSequence();
    
    // Clean up any existing interval
    if (progressIntervalRef.current !== null) {
      clearInterval(progressIntervalRef.current);
      progressIntervalRef.current = null;
    }

    // Reset timer progress and start a new timer
    setTimerProgress(0);
    setInitialTimerCompleted(false);

    const startTime = Date.now();
    const timerDuration = 8000; // 8 seconds

    // Update the timer progress every 50ms
    progressIntervalRef.current = window.setInterval(() => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min((elapsed / timerDuration) * 100, 100);
      setTimerProgress(progress);

      if (progress >= 100) {
        if (progressIntervalRef.current !== null) {
          clearInterval(progressIntervalRef.current);
          progressIntervalRef.current = null;
        }
        setInitialTimerCompleted(true);
      }
    }, 50);

    // Play the timed sound sequence for steals
    // adjust to 5000 to handle 2seconds of buzzer
    playTimedSoundSequence(SOUNDS.QUESTION_SELECT, 8000, SOUNDS.BUZZER, () => {
      // Ensure the timer is completed when the sequence completes
      if (progressIntervalRef.current !== null) {
        clearInterval(progressIntervalRef.current);
        progressIntervalRef.current = null;
      }
      setTimerProgress(100);
      setInitialTimerCompleted(true);
    });
  };

  const initialData = dataJson as unknown as GameData;
  const [state, setState] = useState<GameState>({
    data: initialData,
    teams: teamsJson.teams as Team[],
    selected: null,
    showQuestion: false,
    showAnswer: false,
  });

  const revealedMap = useMemo(() => {
    const map: Record<string, boolean> = {};
    state.data.categories.forEach((c, ci) =>
      c.clues.forEach((cl, li) => {
        const key = `${ci}-${li}`;
        map[key] = Boolean(cl.revealed);
      })
    );
    return map;
  }, [state.data]);

  // Auto-save happens in handleAdjustScore

  // Load game state from gameSession.json
  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Always use the teams from teams.json file
    setState((prevState) => ({
      ...prevState,
      teams: teamsJson.teams as Team[],
    }));

    // Load game state from API
    async function loadGameState() {
      try {
        const response = await fetch('/api/load-game');
        if (!response.ok) {
          throw new Error('Failed to load game state');
        }

        const savedState = await response.json();

        // Only restore revealed clues and scores, but keep team names from teams.json
        if (savedState.revealedClues) {
          const updatedCategories = [...state.data.categories];
          Object.keys(savedState.revealedClues).forEach((key) => {
            if (savedState.revealedClues[key]) {
              const [categoryIndex, clueIndex] = key.split('-').map(Number);
              if (
                updatedCategories[categoryIndex] &&
                updatedCategories[categoryIndex].clues[clueIndex]
              ) {
                updatedCategories[categoryIndex].clues[clueIndex].revealed =
                  true;
              }
            }
          });

          setState((prevState) => ({
            ...prevState,
            data: {
              ...prevState.data,
              categories: updatedCategories,
            },
          }));
        }

        // Update scores for teams that exist in teams.json
        if (savedState.teams) {
          const teamsWithSavedScores = teamsJson.teams.map((team) => {
            const savedTeam = savedState.teams.find(
              (t: Team) => t.id === team.id
            );
            return savedTeam ? { ...team, score: savedTeam.score } : team;
          });

          setState((prevState) => ({
            ...prevState,
            teams: teamsWithSavedScores as Team[],
          }));
        }
      } catch (error) {
        console.error('Error loading saved game state:', error);
      }
    }

    loadGameState();
  }, []);

  // Add cleanup effect for intervals and sound sequences
  useEffect(() => {
    return () => {
      // Clean up any existing interval on unmount
      if (progressIntervalRef.current !== null) {
        clearInterval(progressIntervalRef.current);
        progressIntervalRef.current = null;
      }
      
      // Cancel any active sound sequence
      cancelTimedSoundSequence();
    };
  }, []);

  function handleSelect(categoryIndex: number, clueIndex: number) {
    // Clean up any existing interval
    if (progressIntervalRef.current !== null) {
      clearInterval(progressIntervalRef.current);
      progressIntervalRef.current = null;
    }
    
    // Reset the initial timer completed state when selecting a new question
    setInitialTimerCompleted(false);
    setTimerProgress(0);

    // Start the timer progress animation
    const startTime = Date.now();
    const timerDuration = 8000; // 8 seconds

    // Update the timer progress every 50ms
    progressIntervalRef.current = window.setInterval(() => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min((elapsed / timerDuration) * 100, 100);
      setTimerProgress(progress);

      if (progress >= 100) {
        if (progressIntervalRef.current !== null) {
          clearInterval(progressIntervalRef.current);
          progressIntervalRef.current = null;
        }
        setInitialTimerCompleted(true);
      }
    }, 50);

    // Play the timed sound sequence when selecting a question
    playTimedSoundSequence(SOUNDS.QUESTION_SELECT, 5000, SOUNDS.BUZZER, () => {
      // Ensure the timer is completed when the sequence completes
      if (progressIntervalRef.current !== null) {
        clearInterval(progressIntervalRef.current);
        progressIntervalRef.current = null;
      }
      setTimerProgress(100);
      setInitialTimerCompleted(true);
    });

    setState((prev) => ({
      ...prev,
      selected: { categoryIndex, clueIndex },
      showQuestion: true,
      showAnswer: false,
    }));
  }

  function handleShowAnswer() {
    // Cancel any active timed sound sequence when answer is revealed
    cancelTimedSoundSequence();
    
    // Clean up any existing interval
    if (progressIntervalRef.current !== null) {
      clearInterval(progressIntervalRef.current);
      progressIntervalRef.current = null;
    }
    
    // Set timer progress to complete
    setTimerProgress(100);
    setInitialTimerCompleted(true);
    
    playSound(SOUNDS.REVEAL_ANSWER);
    setState((prev) => ({ ...prev, showAnswer: true }));
  }

  function handleCloseClue() {
    // Cancel any active timed sound sequence when modal is closed
    cancelTimedSoundSequence();
    
    // Clean up any existing interval
    if (progressIntervalRef.current !== null) {
      clearInterval(progressIntervalRef.current);
      progressIntervalRef.current = null;
    }
    
    // Reset timer progress
    setTimerProgress(0);
    setInitialTimerCompleted(false);
    setState((prev) => {
      if (!prev.selected) return prev;
      const { categoryIndex, clueIndex } = prev.selected;

      // Only mark the clue as revealed if the answer was shown
      const categories: Category[] = prev.data.categories.map((c, ci) => {
        if (ci !== categoryIndex) return c;
        return {
          ...c,
          clues: c.clues.map((cl, li) => {
            // Only mark as revealed if this is the selected clue AND the answer was shown
            if (li === clueIndex && prev.showAnswer) {
              return { ...cl, revealed: true };
            }
            return cl;
          }),
        };
      });

      const updatedState = {
        ...prev,
        data: { ...prev.data, categories },
        selected: null,
        showQuestion: false,
        showAnswer: false,
      };

      // Save the updated state if a clue was revealed
      if (prev.showAnswer) {
        const updatedRevealedMap = { ...revealedMap };
        const key = `${categoryIndex}-${clueIndex}`;
        updatedRevealedMap[key] = true;

        // Save to API endpoint
        fetch('/api/save-game', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            teams: prev.teams,
            revealedClues: updatedRevealedMap,
          }),
        }).catch((error) => {
          console.error('Error saving game state:', error);
        });
      }

      return updatedState;
    });
  }

  function handleAddTeam(name: string) {
    setState((prev) => ({
      ...prev,
      teams: [...prev.teams, { id: `t${Date.now()}`, name, score: 0 }],
    }));
  }

  function handleAdjustScore(teamId: string, delta: number) {
    setState((prev) => {
      const updatedTeams = prev.teams.map((t) =>
        t.id === teamId ? { ...t, score: t.score + delta } : t
      );

      // Automatically save game state after updating scores
      if (typeof window !== 'undefined') {
        // Save to API endpoint
        fetch('/api/save-game', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            teams: updatedTeams,
            revealedClues: revealedMap,
          }),
        }).catch((error) => {
          console.error('Error saving game state:', error);
        });
      }

      return {
        ...prev,
        teams: updatedTeams,
      };
    });
  }

  const selectedClue = state.selected
    ? state.data.categories[state.selected.categoryIndex].clues[
        state.selected.clueIndex
      ]
    : null;

  return (
    <Box className={styles.pageContainer}>
      {/* Background spotlight effects */}
      <Box className={styles.spotlightEffect} />
      <Box className={styles.gridPattern} />

      <Container
        size='xl'
        className={styles.contentContainer}
      >
        <Stack gap='md' style={{ flex: 1 }}>
          <Box className={styles.header}>
            {/* Header shine effect */}
            <Box className={styles.headerShine} />

            <div className={styles.headerContent}>
              <Title
                order={1}
                ta='center'
                className={styles.title}
              >
                Jeopardy!
              </Title>
            </div>
          </Box>
          
          {/* Theme Selector */}
          {/* <ThemeSelector onThemeChange={handleThemeChange} initialTheme={currentTheme} /> */}
          
          <Button
            onClick={handleToggleSound}
            className={styles.soundButton}
          >
            {!isSoundPlaying
              ? '🔇 Play Game Music'
              : isMuted
              ? '🔇 Sound Off'
              : '🔊 Sound On'}
          </Button>

          <Grid gutter='md' style={{ flex: 1, minHeight: 0 }}>
            <Grid.Col
              span={{ base: 12, md: 3 }}
              order={{ base: 2, md: 1 }}
              style={{ display: 'flex', flexDirection: 'column' }}
            >
              <Paper className={styles.controlPanel}>
                <ControlPanel
                  teams={state.teams}
                  onAdjustScore={handleAdjustScore}
                  onShowQuestion={() => {}}
                  onShowAnswer={handleShowAnswer}
                  onCloseClue={handleCloseClue}
                  canShowQuestion={
                    Boolean(state.selected) && !state.showQuestion
                  }
                  canShowAnswer={
                    Boolean(state.selected) &&
                    state.showQuestion &&
                    !state.showAnswer
                  }
                />
              </Paper>
            </Grid.Col>
            <Grid.Col
              span={{ base: 12, md: 9 }}
              order={{ base: 1, md: 2 }}
              style={{ display: 'flex', flexDirection: 'column' }}
            >
              <JeopardyBoard
                categories={state.data.categories}
                onSelect={handleSelect}
                revealedMap={revealedMap}
              />
            </Grid.Col>
          </Grid>

          {/* Scoreboard positioned at bottom horizontally */}
          <Paper className={styles.scoreboardPanel}>
            <Scoreboard teams={state.teams} />
          </Paper>
        </Stack>

        <Modal
          opened={Boolean(state.selected)}
          onClose={handleCloseClue}
          size='xl'
          centered
          withCloseButton={false}
          scrollAreaComponent={Box}
          classNames={{
            content: styles.modal,
            overlay: 'bg-black/80 backdrop-blur-sm',
            body: 'p-0 flex-1 flex flex-col overflow-hidden',
          }}
        >
          {/* Modal background effects */}
          <Box className={styles.modalBackground} />

          {/* Light beam effect */}
          <Box className={styles.lightBeam} />

          <Stack className={styles.modalContent}>
            {selectedClue && (
              <>
                <Title
                  order={3}
                  className={styles.valueTitle}
                >
                  {selectedClue.value}
                </Title>

                {state.showQuestion && (
                  <Title
                    order={2}
                    className={styles.questionText}
                  >
                    {selectedClue.question}
                  </Title>
                )}

                {!state.showAnswer && (
                  <Flex direction='column' gap='md'>
                    {/* Timer progress bar */}
                    {!initialTimerCompleted && (
                      <Box className={styles.timerContainer}>
                        <Box 
                          className={styles.timerProgress}
                          style={{ width: `${timerProgress}%` }}
                        />
                      </Box>
                    )}
                    <Box className={styles.buttonContainer}>
                      <Button
                        onClick={handleShowAnswer}
                        size='lg'
                        className={styles.revealButton}
                      >
                        Reveal Answer
                      </Button>

                      {/* Steal button - disabled until initial timer completes */}
                      <Button
                        onClick={handleSteal}
                        size='lg'
                        disabled={!initialTimerCompleted}
                        className={`${styles.stealButton} ${initialTimerCompleted ? styles.active : styles.disabled}`}
                        title={
                          initialTimerCompleted
                            ? 'Restart the timer for a steal attempt'
                            : 'Wait for the initial timer to complete'
                        }
                      >
                        Steal (5s Timer)
                      </Button>
                    </Box>
                  </Flex>
                )}

                {state.showAnswer && (
                  <Box className={styles.answerContainer}>
                    <Text className={styles.answerLabel}>
                      Answer:
                    </Text>
                    <Title
                      order={2}
                      className={styles.answerText}
                    >
                      {selectedClue.answer}
                    </Title>
                  </Box>
                )}
              </>
            )}
          </Stack>
        </Modal>
      </Container>
    </Box>
  );
}