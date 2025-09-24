"use client";

import { Card, Grid, Stack, Text, Title, Box } from "@mantine/core";
import { useEffect } from "react";
import { preloadSounds } from "@/utils/sound";
import { Category, Clue } from "@/types/game";
import styles from "@/styles/JeopardyBoard.module.scss";

type JeopardyBoardProps = {
  categories: Category[];
  onSelect: (categoryIndex: number, clueIndex: number) => void;
  revealedMap: Record<string, boolean>;
};

function ClueTile({ value, disabled, onClick }: { value: number; disabled: boolean; onClick: () => void }) {
  return (
    <Card
      withBorder
      onClick={() => !disabled && onClick()}
      className={`${styles.clueTile} ${disabled ? styles.disabled : styles.active}`}
      radius="sm"
      shadow="lg"
    >
      {/* Shine effect */}
      {!disabled && <Box className={styles.clueShine} />}
      
      {/* Glow border effect */}
      {!disabled && <Box className={styles.glowBorder} />}
      
      {/* Value text */}
      <Title 
        order={1}
        className={styles.valueText}
      >
        {value}
      </Title>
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
    <Box className={styles.boardContainer}>
      {/* Background light effects */}
      <Box className={styles.backgroundLight} />
      
      <Stack gap="xs" style={{ position: "relative", zIndex: 1 }}>
        <Grid gutter="xs">
          {categories.map((category, ci) => (
            <Grid.Col key={ci} span={{ base: 12, sm: 6, md: 4, lg: 3, xl: 2 }}>
              <Card 
                withBorder 
                radius="sm" 
                className={styles.categoryCard}
              >
                {/* Category card shine */}
                <Box className={styles.categoryShine} />
                
                <Text className={styles.categoryText}>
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