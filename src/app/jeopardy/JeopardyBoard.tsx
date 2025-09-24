"use client";

import { Card, Grid, Stack, Text, Title, Box } from "@mantine/core";
import { useEffect } from "react";
import { preloadSounds } from "@/utils/sound";
import { Category, Clue } from "@/types/game";

type JeopardyBoardProps = {
  categories: Category[];
  onSelect: (categoryIndex: number, clueIndex: number) => void;
  revealedMap: Record<string, boolean>;
};

// Authentic Jeopardy colors
const JEOPARDY_BLUE = "#060CE9";       // Classic Jeopardy blue
const JEOPARDY_GOLD = "#FFCC00";       // Gold for values/text
const JEOPARDY_DARK_BLUE = "#000080";  // Darker blue for revealed tiles
const JEOPARDY_BORDER = "#FFFFFF";     // White borders

function ClueTile({ value, disabled, onClick }: { value: number; disabled: boolean; onClick: () => void }) {
  return (
    <Card
      withBorder
      onClick={() => !disabled && onClick()}
      style={{
        background: disabled ? JEOPARDY_DARK_BLUE : JEOPARDY_BLUE,
        borderColor: JEOPARDY_BORDER,
        borderWidth: "3px",
        cursor: disabled ? "default" : "pointer",
        height: "100%",
        minHeight: 80,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        boxShadow: disabled ? "none" : "0 0 15px rgba(255, 255, 255, 0.4), inset 0 0 10px rgba(255, 255, 255, 0.2)",
        transition: "all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)",
        transform: disabled ? "none" : "scale(1)",
        position: "relative",
      }}
      radius="sm"
      shadow="lg"
      className="clue-tile"
    >
      {/* Shine effect */}
      {!disabled && (
        <Box 
          style={{ 
            position: "absolute", 
            inset: 0, 
            background: "linear-gradient(135deg, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0) 50%)",
            borderRadius: "4px",
            zIndex: 1
          }} 
        />
      )}
      
      {/* Glow border effect */}
      {!disabled && (
        <Box 
          style={{ 
            position: "absolute", 
            inset: -2, 
            background: "linear-gradient(45deg, rgba(255,204,0,0.3), rgba(255,255,255,0.3))",
            borderRadius: "6px",
            zIndex: 0,
            filter: "blur(2px)"
          }} 
        />
      )}
      
      {/* Value text */}
      <Title 
        order={1} 
        c={disabled ? "#444" : JEOPARDY_GOLD} 
        style={{ 
          letterSpacing: 1,
          fontWeight: 800,
          fontSize: "2.2rem",
          fontFamily: "'Swiss911', 'Impact', 'Arial Narrow', sans-serif",
          textShadow: disabled ? "none" : "2px 2px 2px rgba(0,0,0,0.5), 0 0 10px rgba(255,204,0,0.5)",
          opacity: disabled ? 0.4 : 1,
          zIndex: 2,
          position: "relative"
        }}
      >
        {value}
      </Title>
      
      <style jsx global>{`
        .clue-tile:hover {
          transform: ${disabled ? "none" : "scale(1.03)"};
          box-shadow: ${disabled ? "none" : "0 0 20px rgba(255, 255, 255, 0.6), inset 0 0 15px rgba(255, 255, 255, 0.3)"};
        }
      `}</style>
    </Card>
  );
}

export function JeopardyBoard({ categories, onSelect, revealedMap }: JeopardyBoardProps) {
  const maxClues = Math.max(...categories.map((c) => c.clues.length));

  // Preload sounds when component mounts
  useEffect(() => {
    preloadSounds();
  }, []);

  return (
    <Box 
      style={{ 
        background: "linear-gradient(180deg, #000 0%, #000033 100%)", 
        padding: "20px", 
        borderRadius: "10px",
        boxShadow: "0 0 30px rgba(0, 0, 100, 0.5)",
        border: "3px solid #000080",
        position: "relative",
        overflow: "hidden"
      }}
    >
      {/* Background light effects */}
      <Box 
        style={{ 
          position: "absolute",
          top: "0",
          left: "0",
          width: "100%",
          height: "100%",
          background: "radial-gradient(circle at 50% 0%, rgba(0,12,233,0.3) 0%, rgba(0,0,0,0) 70%)",
          zIndex: 0
        }}
      />
      
      <Stack gap="xs" style={{ position: "relative", zIndex: 1 }}>
        <Grid gutter="xs">
          {categories.map((category, ci) => (
            <Grid.Col key={ci} span={{ base: 12, sm: 6, md: 4, lg: 3, xl: 2 }}>
              <Card 
                withBorder 
                radius="sm" 
                style={{ 
                  background: "#000033", 
                  borderColor: JEOPARDY_BORDER,
                  borderWidth: "3px",
                  minHeight: "70px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "12px 8px",
                  boxShadow: "0 0 15px rgba(0,0,80,0.7), inset 0 0 10px rgba(0,0,80,0.5)",
                  position: "relative",
                }}
              >
                {/* Category card shine */}
                <Box 
                  style={{ 
                    position: "absolute",
                    top: "0",
                    left: "0",
                    width: "100%",
                    height: "100%",
                    background: "linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0) 50%)",
                    zIndex: 1
                  }}
                />
                
                <Text 
                  fw={700} 
                  ta="center" 
                  c={JEOPARDY_GOLD} 
                  style={{ 
                    textTransform: "uppercase",
                    fontSize: "1.1rem",
                    lineHeight: 1.2,
                    fontFamily: "'ITC Korinna', 'Times New Roman', serif",
                    textShadow: "2px 2px 2px rgba(0,0,0,0.8), 0 0 10px rgba(255,204,0,0.3)",
                    zIndex: 2,
                    position: "relative"
                  }}
                >
                  {category.title}
                </Text>
              </Card>
            </Grid.Col>
          ))}
        </Grid>

        {Array.from({ length: maxClues }).map((_, clueIndex) => (
          <Grid key={clueIndex} gutter="xs">
            {categories.map((category, ci) => {
              const clue: Clue | undefined = category.clues[clueIndex];
              const key = `${ci}-${clueIndex}`;
              // Only consider a tile revealed if its answer has been shown
              const isRevealed = revealedMap[key] === true;
              return (
                <Grid.Col key={ci} span={{ base: 12, sm: 6, md: 4, lg: 3, xl: 2 }}>
                  {clue ? (
                    <ClueTile
                      value={clue.value}
                      disabled={Boolean(isRevealed)}
                      onClick={() => {
                        onSelect(ci, clueIndex);
                      }}
                    />
                  ) : (
                    <div style={{ height: "100px" }} />
                  )}
                </Grid.Col>
              );
            })}
          </Grid>
        ))}
      </Stack>
    </Box>
  );
}

export default JeopardyBoard;


