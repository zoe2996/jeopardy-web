'use client';

import {
  Button,
  Group,
  NumberInput,
  Stack,
  Title,
  Box,
  Text,
  Select,
} from '@mantine/core';
import { useState, useEffect } from 'react';
import { playSound, preloadSounds, SOUNDS } from '@/utils/sound';
import { Team } from '@/types/game';
import styles from '@/styles/ControlPanel.module.scss';

type ControlPanelProps = {
  teams: Team[];
  onAdjustScore: (teamId: string, delta: number) => void;
  onShowQuestion: () => void;
  onShowAnswer: () => void;
  onCloseClue: () => void;
  canShowQuestion: boolean;
  canShowAnswer: boolean;
};

export function ControlPanel({
  teams,
  onAdjustScore,
  onShowQuestion,
  onShowAnswer,
  onCloseClue,
  canShowQuestion,
  canShowAnswer,
}: ControlPanelProps) {
  const [deltaRef, setDeltaRef] = useState(200);
  const [selectedTeam, setSelectedTeam] = useState<string | null>(teams[0].id);
  const [pointsAdded, setPointsAdded] = useState(false);

  // Preload sounds when component mounts
  useEffect(() => {
    preloadSounds();
  }, []);

  return (
    <Stack gap='xs' className={styles.controlPanelContainer}>
      <Title
        order={4}
        className={styles.controlPanelTitle}
      >
        Game Controls
      </Title>

      <Box className={styles.controlPanelBox}>
        <Box className={styles.panelShine} />

        <div className={styles.panelContent}>
          <Text className={styles.sectionTitle}>
            Predefined Points
          </Text>

          <Group grow mb='md' className={styles.pointsButtonGroup}>
            {[200, 400, 600, 800, 1000].map((value) => (
              <Button
                key={value}
                onClick={() => setDeltaRef(value)}
                className={`${styles.pointsButton} ${deltaRef === value ? styles.active : ''}`}
              >
                {value}
              </Button>
            ))}
          </Group>

          <NumberInput
            label='Points to Add/Subtract'
            placeholder='Enter points'
            onChange={(v) => setDeltaRef(Number(v) || 0)}
            value={deltaRef}
            className={styles.pointsInput}
          />

          <Text className={styles.sectionTitle}>
            Select Team
          </Text>

          {/* Team Selection */}
          <Box className={styles.teamSelectionBox}>
            <Select
              label='Select a team'
              placeholder='Choose team'
              value={selectedTeam}
              onChange={setSelectedTeam}
              data={teams.map((team) => ({ value: team.id, label: team.name }))}
              style={{ width: '100%' }}
            />
          </Box>

          {/* Add Points Button */}
          <Button
            fullWidth
            size='lg'
            onClick={() => {
              if (selectedTeam) {
                onAdjustScore(selectedTeam, deltaRef);
                
                // Play appropriate sound based on points being added or subtracted
                if (deltaRef >= 0) {
                  playSound(SOUNDS.POINTS_ADD);
                } else {
                  playSound(SOUNDS.POINTS_SUBTRACT);
                }
                
                // Flash feedback
                setPointsAdded(true);
                setTimeout(() => setPointsAdded(false), 1200);
              }
            }}
            disabled={!selectedTeam}
            className={`${styles.addPointsButton} ${pointsAdded ? styles.success : ''} ${!selectedTeam ? styles.disabled : ''}`}
          >
            {pointsAdded
              ? 'Points Added & Game Saved!'
              : deltaRef >= 0
              ? `Add ${deltaRef} Points`
              : `Subtract ${Math.abs(deltaRef)} Points`}
          </Button>
        </div>
      </Box>
    </Stack>
  );
}

export default ControlPanel;