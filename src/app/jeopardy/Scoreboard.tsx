"use client";

import { Card, Grid, Text, Title, Box } from "@mantine/core";
import { Team } from "@/types/game";
import styles from "@/styles/Scoreboard.module.scss";

export function Scoreboard({ teams }: { teams: Team[] }) {
  return (
    <Box className={styles.scoreboardContainer}>
      <Title order={4} className={styles.scoreboardTitle}>
        Scoreboard
      </Title>
      <Grid gutter="sm">
        {teams.map((t) => (
          <Grid.Col key={t.id} span={{ base: 6, sm: 4, md: 3 }}>
            <Card 
              withBorder 
              radius="sm" 
              className={styles.scoreCard}
            >
              {/* Score card shine effect */}
              <Box className={styles.scoreCardShine} />
              
              <Text className={styles.teamName}>
                {t.name}
              </Text>
              <Title order={2} className={styles.scoreValue}>
                {t.score}
              </Title>
              
              {/* Pulsing glow effect for scores */}
              <Box className={styles.pulsingGlow} />
            </Card>
          </Grid.Col>
        ))}
      </Grid>
    </Box>
  );
}

export default Scoreboard;