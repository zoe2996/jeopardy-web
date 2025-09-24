"use client";

import { useEffect, useMemo, useState } from "react";
import { Container, Grid, Modal, Stack, Text, Title, Box, Paper, Button } from "@mantine/core";
import JeopardyBoard from "./JeopardyBoard";
import ControlPanel from "./ControlPanel";
import Scoreboard from "./Scoreboard";
import type { Category, GameData, GameState, Team } from "@/types/game";
import dataJson from "@/data/questions.json";
import teamsJson from "@/data/teams.json";

export default function JeopardyPage() {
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

  // Load game state from sessionStorage (simulating loading from gameSession.json)
  useEffect(() => {
    if (typeof window === "undefined") return;
    
    // Always use the teams from teams.json file
    setState(prevState => ({
      ...prevState,
      teams: teamsJson.teams as Team[],
    }));
    
    const saved = window.sessionStorage.getItem("jeopardy_state");
    if (saved) {
      try {
        const savedState = JSON.parse(saved);
        
        // Only restore revealed clues and scores, but keep team names from teams.json
        if (savedState.revealedClues) {
          const updatedCategories = [...state.data.categories];
          Object.keys(savedState.revealedClues).forEach(key => {
            if (savedState.revealedClues[key]) {
              const [categoryIndex, clueIndex] = key.split('-').map(Number);
              if (
                updatedCategories[categoryIndex] && 
                updatedCategories[categoryIndex].clues[clueIndex]
              ) {
                updatedCategories[categoryIndex].clues[clueIndex].revealed = true;
              }
            }
          });
          
          setState(prevState => ({
            ...prevState,
            data: {
              ...prevState.data,
              categories: updatedCategories
            }
          }));
        }
        
        // Update scores for teams that exist in teams.json
        if (savedState.teams) {
          const teamsWithSavedScores = teamsJson.teams.map(team => {
            const savedTeam = savedState.teams.find((t: Team) => t.id === team.id);
            return savedTeam ? { ...team, score: savedTeam.score } : team;
          });
          
          setState(prevState => ({
            ...prevState,
            teams: teamsWithSavedScores as Team[],
          }));
        }
      } catch (error) {
        console.error("Error loading saved game state:", error);
      }
    }
  }, []);

  function handleSelect(categoryIndex: number, clueIndex: number) {
    setState((prev) => ({
      ...prev,
      selected: { categoryIndex, clueIndex },
      showQuestion: true,
      showAnswer: false,
    }));
  }

  function handleShowAnswer() {
    setState((prev) => ({ ...prev, showAnswer: true }));
  }

  function handleCloseClue() {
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
      
      return {
        ...prev,
        data: { ...prev.data, categories },
        selected: null,
        showQuestion: false,
        showAnswer: false,
      };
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
        (t.id === teamId ? { ...t, score: t.score + delta } : t)
      );
      
      // Automatically save game state after updating scores
      if (typeof window !== "undefined") {
        window.sessionStorage.setItem("jeopardy_state", JSON.stringify({
          teams: updatedTeams,
          revealedClues: revealedMap
        }));
      }
      
      return {
        ...prev,
        teams: updatedTeams,
      };
    });
  }

  const selectedClue = state.selected
    ? state.data.categories[state.selected.categoryIndex].clues[state.selected.clueIndex]
    : null;

  return (
    <Box 
      style={{ 
        background: "linear-gradient(180deg, #000 0%, #000033 100%)", 
        minHeight: "100vh",
        height: "auto",
        padding: "24px 16px 48px 16px", /* Added bottom padding */
        position: "relative",
        display: "flex",
        flexDirection: "column"
      }}
    >
      {/* Background spotlight effects */}
      <Box 
        style={{ 
          position: "fixed",
          top: "-50%",
          left: "0",
          width: "100%",
          height: "200%",
          background: "radial-gradient(ellipse at 50% 0%, rgba(0,12,233,0.2) 0%, rgba(0,0,0,0) 70%)",
          zIndex: 0,
          pointerEvents: "none"
        }}
      />
      
      <Box 
        style={{ 
          position: "absolute",
          top: "0",
          left: "0",
          width: "100%",
          height: "100%",
          minHeight: "100vh",
          background: "url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI1IiBoZWlnaHQ9IjUiPgo8cmVjdCB3aWR0aD0iNSIgaGVpZ2h0PSI1IiBmaWxsPSIjMDAwMDMzIj48L3JlY3Q+CjxwYXRoIGQ9Ik0wIDVMNSAwWk02IDRMNCA2Wk0tMSAxTDEgLTFaIiBzdHJva2U9IiMwMDAwNjYiIHN0cm9rZS13aWR0aD0iMSI+PC9wYXRoPgo8L3N2Zz4=')",
          backgroundAttachment: "fixed",
          opacity: 0.3,
          zIndex: 0,
          pointerEvents: "none"
        }}
      />
      
      <Container size="xl" style={{ position: "relative", zIndex: 1, minHeight: "100vh", height: "auto", display: "flex", flexDirection: "column", flex: 1 }}>
        <Stack gap="md" style={{ flex: 1 }}>
          <Box 
            style={{ 
              textAlign: "center", 
              marginBottom: "24px",
              background: "linear-gradient(135deg, #000080 0%, #060CE9 50%, #000080 100%)",
              padding: "20px 16px",
              borderRadius: "12px",
              boxShadow: "0 0 30px rgba(255, 204, 0, 0.4), inset 0 0 20px rgba(0,0,0,0.5)",
              border: "3px solid #FFCC00",
              position: "relative",
            }}
          >
            {/* Header shine effect */}
            <Box 
              style={{ 
                position: "absolute",
                top: "-50%",
                left: "-50%",
                width: "200%",
                height: "200%",
                background: "radial-gradient(ellipse at center, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0) 70%)",
                transform: "rotate(45deg)",
                zIndex: 1,
                pointerEvents: "none"
              }}
            />
            
            <Title 
              order={1} 
              ta="center" 
              c="#FFCC00" 
              style={{ 
                fontSize: "3.5rem", 
                fontFamily: "'ITC Korinna', 'Impact', 'Times New Roman', serif",
                fontWeight: 800,
                textTransform: "uppercase",
                letterSpacing: "3px",
                textShadow: "3px 3px 5px rgba(0,0,0,0.8), 0 0 15px rgba(255,204,0,0.5)",
                position: "relative",
                zIndex: 2
              }}
            >
              Jeopardy!
            </Title>
          </Box>

          <Grid gutter="md" style={{ flex: 1, minHeight: 0 }}>
            <Grid.Col span={{ base: 12, md: 3 }} order={{ base: 2, md: 1 }} style={{ display: "flex", flexDirection: "column" }}>
              <Paper 
                style={{ 
                  background: "#000080", 
                  padding: "16px", 
                  borderRadius: "8px",
                  border: "2px solid #FFCC00",
                  height: "100%"
                }}
              >
                <ControlPanel
                  teams={state.teams}
                  onAdjustScore={handleAdjustScore}
                  onShowQuestion={() => {}}
                  onShowAnswer={handleShowAnswer}
                  onCloseClue={handleCloseClue}
                  canShowQuestion={Boolean(state.selected) && !state.showQuestion}
                  canShowAnswer={Boolean(state.selected) && state.showQuestion && !state.showAnswer}
                />
              </Paper>
            </Grid.Col>
            <Grid.Col span={{ base: 12, md: 9 }} order={{ base: 1, md: 2 }} style={{ display: "flex", flexDirection: "column" }}>
              <JeopardyBoard categories={state.data.categories} onSelect={handleSelect} revealedMap={revealedMap} />
            </Grid.Col>
          </Grid>
          
          {/* Scoreboard positioned at bottom horizontally */}
          <Paper 
            style={{ 
              background: "#000080", 
              padding: "16px", 
              borderRadius: "8px",
              border: "2px solid #FFCC00",
              marginTop: "16px"
            }}
          >
            <Scoreboard teams={state.teams} />
          </Paper>
        </Stack>

        <Modal
          opened={Boolean(state.selected)}
          onClose={handleCloseClue}
          size="xl"
          centered
          withCloseButton={false}
          scrollAreaComponent={Box}
          styles={{
            content: {
              background: "#060CE9",
              border: "4px solid #FFCC00",
              borderRadius: "10px",
              boxShadow: "0 0 40px rgba(255,204,0,0.5), inset 0 0 30px rgba(0,0,0,0.4)",
              position: "relative",
              overflow: "hidden",
              maxHeight: "90vh",
              display: "flex",
              flexDirection: "column"
            },
            overlay: {
              backdropFilter: "blur(4px)",
              background: "rgba(0,0,0,0.8)"
            },
            body: {
              padding: 0,
              flex: 1,
              display: "flex",
              flexDirection: "column",
              overflow: "hidden"
            }
          }}
        >
          {/* Modal background effects */}
          <Box 
            style={{ 
              position: "absolute",
              top: "0",
              left: "0",
              width: "100%",
              height: "100%",
              background: "radial-gradient(circle at center, rgba(0,12,233,0.7) 0%, rgba(0,0,50,1) 100%)",
              zIndex: 0
            }}
          />
          
          {/* Light beam effect */}
          <Box 
            style={{ 
              position: "absolute",
              top: "-100%",
              left: "50%",
              transform: "translateX(-50%) rotate(45deg)",
              width: "200%",
              height: "300%",
              background: "linear-gradient(transparent, rgba(255,255,255,0.1), transparent)",
              zIndex: 1,
              animation: "lightBeam 5s infinite linear"
            }}
          />
          
          <Stack p="xl" style={{ position: "relative", zIndex: 2, flex: 1, overflow: "hidden" }}>
            {selectedClue && (
              <>
                <Title order={3} ta="center" c="#FFCC00" style={{ 
                  marginBottom: "20px", 
                  fontSize: "2.5rem",
                  fontFamily: "'Swiss911', 'Impact', 'Arial Narrow', sans-serif",
                  textShadow: "3px 3px 5px rgba(0,0,0,0.8), 0 0 15px rgba(255,204,0,0.5)"
                }}>
                  {selectedClue.value}
                </Title>
                
                {state.showQuestion && (
                  <Title order={2} ta="center" c="white" style={{ 
                    fontFamily: "'ITC Korinna', 'Times New Roman', serif",
                    lineHeight: 1.5,
                    fontSize: "2rem",
                    padding: "20px",
                    textShadow: "2px 2px 3px rgba(0,0,0,0.8)",
                    maxHeight: "50vh",
                    overflowY: "auto"
                  }}>
                    {selectedClue.question}
                  </Title>
                )}
                
                {!state.showAnswer && (
                  <Button
                    onClick={handleShowAnswer}
                    size="lg"
                    style={{
                      marginTop: "20px",
                      background: "linear-gradient(to bottom, #FFCC00, #E6B800)",
                      color: "#000080",
                      fontWeight: "bold",
                      fontSize: "1.2rem",
                      padding: "12px 24px",
                      boxShadow: "0 0 15px rgba(255,204,0,0.5), inset 0 0 8px rgba(255,255,255,0.3)",
                      border: "2px solid #E6B800",
                      width: "fit-content",
                      alignSelf: "center",
                      transition: "all 0.2s ease"
                    }}
                    className="reveal-button"
                  >
                    Reveal Answer
                  </Button>
                )}
                
                {state.showAnswer && (
                  <Box style={{ 
                    padding: "20px",
                    marginBottom: "20px",
                    borderTop: "2px solid rgba(255,255,255,0.2)"
                  }}>
                    <Text ta="center" c="white" style={{ 
                      fontSize: "1.2rem",
                      marginBottom: "10px",
                      opacity: 0.8
                    }}>
                      Answer:
                    </Text>
                    <Title order={2} ta="center" c="#FFCC00" style={{ 
                      fontFamily: "'ITC Korinna', 'Times New Roman', serif",
                      lineHeight: 1.5,
                      fontSize: "2.2rem",
                      textShadow: "2px 2px 3px rgba(0,0,0,0.8), 0 0 15px rgba(255,204,0,0.3)",
                      maxHeight: "50vh",
                      overflowY: "auto"
                    }}>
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
              box-shadow: 0 0 20px rgba(255,204,0,0.7), inset 0 0 10px rgba(255,255,255,0.5);
            }
          `}</style>
          
          <style jsx global>{`
            @keyframes lightBeam {
              0% { transform: translateX(-50%) rotate(45deg) translateY(0); }
              100% { transform: translateX(-50%) rotate(45deg) translateY(100%); }
            }
          `}</style>
        </Modal>
      </Container>
    </Box>
  );
}


