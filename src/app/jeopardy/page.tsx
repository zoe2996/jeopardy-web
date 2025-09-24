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
import type { Category, GameData, GameState, Team } from '@/types/game';
import dataJson from '@/data/questions.json';
import teamsJson from '@/data/teams.json';

export default function JeopardyPage() {
  // State to track if sound is playing, if it's muted, and if the initial timer has completed
  const [isSoundPlaying, setIsSoundPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [initialTimerCompleted, setInitialTimerCompleted] = useState(false);
  const [timerProgress, setTimerProgress] = useState(0); // 0 to 100 for progress bar
  
  // Ref to store interval IDs for cleanup
  const progressIntervalRef = useRef<number | null>(null);
  // Preload sounds when component mounts
  useEffect(() => {
    preloadSounds();
    // Try to play game board sound in a loop when the component mounts
  }, []);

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
    const timerDuration = 5000; // 5 seconds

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
    playTimedSoundSequence(SOUNDS.QUESTION_SELECT, 5000, SOUNDS.BUZZER, () => {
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
    const timerDuration = 5000; // 5 seconds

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
    <Box
      style={{
        background: 'linear-gradient(180deg, #000 0%, #000033 100%)',
        minHeight: '100vh',
        height: 'auto',
        padding: '24px 16px 48px 16px' /* Added bottom padding */,
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Background spotlight effects */}
      <Box
        style={{
          position: 'fixed',
          top: '-50%',
          left: '0',
          width: '100%',
          height: '200%',
          background:
            'radial-gradient(ellipse at 50% 0%, rgba(0,12,233,0.2) 0%, rgba(0,0,0,0) 70%)',
          zIndex: 0,
          pointerEvents: 'none',
        }}
      />

      <Box
        style={{
          position: 'absolute',
          top: '0',
          left: '0',
          width: '100%',
          height: '100%',
          minHeight: '100vh',
          background:
            "url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI1IiBoZWlnaHQ9IjUiPgo8cmVjdCB3aWR0aD0iNSIgaGVpZ2h0PSI1IiBmaWxsPSIjMDAwMDMzIj48L3JlY3Q+CjxwYXRoIGQ9Ik0wIDVMNSAwWk02IDRMNCA2Wk0tMSAxTDEgLTFaIiBzdHJva2U9IiMwMDAwNjYiIHN0cm9rZS13aWR0aD0iMSI+PC9wYXRoPgo8L3N2Zz4=')",
          backgroundAttachment: 'fixed',
          opacity: 0.3,
          zIndex: 0,
          pointerEvents: 'none',
        }}
      />

      <Container
        size='xl'
        style={{
          position: 'relative',
          zIndex: 1,
          minHeight: '100vh',
          height: 'auto',
          display: 'flex',
          flexDirection: 'column',
          flex: 1,
        }}
      >
        <Stack gap='md' style={{ flex: 1 }}>
          <Box
            style={{
              textAlign: 'center',
              marginBottom: '24px',
              background:
                'linear-gradient(135deg, #000080 0%, #060CE9 50%, #000080 100%)',
              padding: '20px 16px',
              borderRadius: '12px',
              boxShadow:
                '0 0 30px rgba(255, 204, 0, 0.4), inset 0 0 20px rgba(0,0,0,0.5)',
              border: '3px solid #FFCC00',
              position: 'relative',
            }}
          >
            {/* Header shine effect */}
            <Box
              style={{
                position: 'absolute',
                top: '-50%',
                left: '-50%',
                width: '200%',
                height: '200%',
                background:
                  'radial-gradient(ellipse at center, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0) 70%)',
                transform: 'rotate(45deg)',
                zIndex: 1,
                pointerEvents: 'none',
              }}
            />

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                position: 'relative',
                zIndex: 2,
              }}
            >
              <Title
                order={1}
                ta='center'
                c='#FFCC00'
                style={{
                  fontSize: '3.5rem',
                  fontFamily:
                    "'ITC Korinna', 'Impact', 'Times New Roman', serif",
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  letterSpacing: '3px',
                  textShadow:
                    '3px 3px 5px rgba(0,0,0,0.8), 0 0 15px rgba(255,204,0,0.5)',
                  marginBottom: '10px',
                }}
              >
                Jeopardy!
              </Title>

              {/* Sound activation button */}
            </div>
          </Box>
          <Button
            onClick={handleToggleSound}
            style={{
              background: 'linear-gradient(to bottom, #FFCC00, #E6B800)',
              color: '#000080',
              fontWeight: 'bold',
              padding: '8px 16px',
              boxShadow:
                '0 0 15px rgba(255,204,0,0.5), inset 0 0 8px rgba(255,255,255,0.3)',
              border: '2px solid #E6B800',
              borderRadius: '4px',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
            }}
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
              <Paper
                style={{
                  background: '#000080',
                  padding: '16px',
                  borderRadius: '8px',
                  border: '2px solid #FFCC00',
                  height: '100%',
                }}
              >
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
          <Paper
            style={{
              background: '#000080',
              padding: '16px',
              borderRadius: '8px',
              border: '2px solid #FFCC00',
              marginTop: '16px',
            }}
          >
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
          styles={{
            content: {
              background: '#060CE9',
              border: '4px solid #FFCC00',
              borderRadius: '10px',
              boxShadow:
                '0 0 40px rgba(255,204,0,0.5), inset 0 0 30px rgba(0,0,0,0.4)',
              position: 'relative',
              overflow: 'hidden',
              maxHeight: '90vh',
              display: 'flex',
              flexDirection: 'column',
            },
            overlay: {
              backdropFilter: 'blur(4px)',
              background: 'rgba(0,0,0,0.8)',
            },
            body: {
              padding: 0,
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
            },
          }}
        >
          {/* Modal background effects */}
          <Box
            style={{
              position: 'absolute',
              top: '0',
              left: '0',
              width: '100%',
              height: '100%',
              background:
                'radial-gradient(circle at center, rgba(0,12,233,0.7) 0%, rgba(0,0,50,1) 100%)',
              zIndex: 0,
            }}
          />

          {/* Light beam effect */}
          <Box
            style={{
              position: 'absolute',
              top: '-100%',
              left: '50%',
              transform: 'translateX(-50%) rotate(45deg)',
              width: '200%',
              height: '300%',
              background:
                'linear-gradient(transparent, rgba(255,255,255,0.1), transparent)',
              zIndex: 1,
              animation: 'lightBeam 5s infinite linear',
            }}
          />

          <Stack
            p='xl'
            style={{
              position: 'relative',
              zIndex: 2,
              flex: 1,
              overflow: 'hidden',
            }}
          >
            {selectedClue && (
              <>
                <Title
                  order={3}
                  ta='center'
                  c='#FFCC00'
                  style={{
                    marginBottom: '20px',
                    fontSize: '2.5rem',
                    fontFamily:
                      "'Swiss911', 'Impact', 'Arial Narrow', sans-serif",
                    textShadow:
                      '3px 3px 5px rgba(0,0,0,0.8), 0 0 15px rgba(255,204,0,0.5)',
                  }}
                >
                  {selectedClue.value}
                </Title>

                {state.showQuestion && (
                  <Title
                    order={2}
                    ta='center'
                    c='white'
                    style={{
                      fontFamily: "'ITC Korinna', 'Times New Roman', serif",
                      lineHeight: 1.5,
                      fontSize: '2rem',
                      padding: '20px',
                      textShadow: '2px 2px 3px rgba(0,0,0,0.8)',
                      maxHeight: '50vh',
                      overflowY: 'auto',
                    }}
                  >
                    {selectedClue.question}
                  </Title>
                )}

                {!state.showAnswer && (
                  <Flex direction='column' gap='md'>
                    {/* Timer progress bar */}
                    {!initialTimerCompleted && (
                      <Box
                        style={{
                          width: '100%',
                          height: '8px',
                          background: 'rgba(105,105,105,0.3)',
                          borderRadius: '4px',
                          marginBottom: '15px',
                          position: 'relative',
                          overflow: 'hidden',
                        }}
                      >
                        <Box
                          style={{
                            position: 'absolute',
                            left: 0,
                            top: 0,
                            height: '100%',
                            width: `${timerProgress}%`,
                            background:
                              'linear-gradient(to right, #FFCC00, #FF4500)',
                            borderRadius: '4px',
                            transition: 'width 0.05s linear',
                          }}
                        />
                      </Box>
                    )}
                    <Box
                      style={{
                        display: 'flex',
                        justifyContent: 'center',
                        gap: '20px',
                        marginTop: '20px',
                        width: '100%',
                      }}
                    >
                      <Button
                        onClick={handleShowAnswer}
                        size='lg'
                        style={{
                          background:
                            'linear-gradient(to bottom, #FFCC00, #E6B800)',
                          color: '#000080',
                          fontWeight: 'bold',
                          fontSize: '1.2rem',
                          padding: '12px 24px',
                          boxShadow:
                            '0 0 15px rgba(255,204,0,0.5), inset 0 0 8px rgba(255,255,255,0.3)',
                          border: '2px solid #E6B800',
                          transition: 'all 0.2s ease',
                        }}
                        className='reveal-button'
                      >
                        Reveal Answer
                      </Button>

                      {/* Steal button - disabled until initial timer completes */}
                      <Button
                        onClick={handleSteal}
                        size='lg'
                        disabled={!initialTimerCompleted}
                        style={{
                          background: initialTimerCompleted
                            ? 'linear-gradient(to bottom, #FF4500, #B22222)'
                            : 'linear-gradient(to bottom, #A9A9A9, #696969)',
                          color: 'white',
                          fontWeight: 'bold',
                          fontSize: '1.2rem',
                          padding: '12px 24px',
                          boxShadow: initialTimerCompleted
                            ? '0 0 15px rgba(255,69,0,0.5), inset 0 0 8px rgba(255,255,255,0.3)'
                            : '0 0 5px rgba(105,105,105,0.5), inset 0 0 5px rgba(169,169,169,0.3)',
                          border: initialTimerCompleted
                            ? '2px solid #B22222'
                            : '2px solid #696969',
                          transition: 'all 0.3s ease',
                          opacity: initialTimerCompleted ? 1 : 0.7,
                        }}
                        className='steal-button'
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
                  <Box
                    style={{
                      padding: '20px',
                      marginBottom: '20px',
                      borderTop: '2px solid rgba(255,255,255,0.2)',
                    }}
                  >
                    <Text
                      ta='center'
                      c='white'
                      style={{
                        fontSize: '1.2rem',
                        marginBottom: '10px',
                        opacity: 0.8,
                      }}
                    >
                      Answer:
                    </Text>
                    <Title
                      order={2}
                      ta='center'
                      c='#FFCC00'
                      style={{
                        fontFamily: "'ITC Korinna', 'Times New Roman', serif",
                        lineHeight: 1.5,
                        fontSize: '2.2rem',
                        textShadow:
                          '2px 2px 3px rgba(0,0,0,0.8), 0 0 15px rgba(255,204,0,0.3)',
                        maxHeight: '50vh',
                        overflowY: 'auto',
                      }}
                    >
                      {selectedClue.answer}
                    </Title>
                  </Box>
                )}
              </>
            )}
          </Stack>

          <style jsx global>{`
            .reveal-button:hover {
              transform: scale(1.05);
              box-shadow: 0 0 20px rgba(255, 204, 0, 0.7),
                inset 0 0 10px rgba(255, 255, 255, 0.5);
            }

            .steal-button:not([disabled]):hover {
              transform: scale(1.05);
              box-shadow: 0 0 20px rgba(255, 69, 0, 0.7),
                inset 0 0 10px rgba(255, 255, 255, 0.5);
            }

            .steal-button[disabled] {
              cursor: not-allowed;
            }

            .steal-button[disabled]:hover {
              /* No transform effect when disabled */
              transform: none;
              /* Subtle pulsing effect to indicate waiting */
              animation: pulse 2s infinite;
            }
          `}</style>

          <style jsx global>{`
            @keyframes lightBeam {
              0% {
                transform: translateX(-50%) rotate(45deg) translateY(0);
              }
              100% {
                transform: translateX(-50%) rotate(45deg) translateY(100%);
              }
            }

            @keyframes pulse {
              0% {
                opacity: 0.7;
                box-shadow: 0 0 5px rgba(105, 105, 105, 0.5);
              }
              50% {
                opacity: 0.8;
                box-shadow: 0 0 8px rgba(105, 105, 105, 0.7);
              }
              100% {
                opacity: 0.7;
                box-shadow: 0 0 5px rgba(105, 105, 105, 0.5);
              }
            }
          `}</style>
        </Modal>
      </Container>
    </Box>
  );
}
