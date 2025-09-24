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
    <Stack gap='xs'>
      <Title
        order={4}
        c='#FFCC00'
        style={{
          textAlign: 'center',
          textTransform: 'uppercase',
          fontFamily: "'ITC Korinna', 'Times New Roman', serif",
          borderBottom: '3px solid #FFCC00',
          paddingBottom: '8px',
          marginBottom: '12px',
          textShadow:
            '2px 2px 3px rgba(0,0,0,0.8), 0 0 10px rgba(255,204,0,0.3)',
          letterSpacing: '1px',
          fontSize: '1.5rem',
        }}
      >
        Game Controls
      </Title>

      <Box
        style={{
          background:
            'linear-gradient(135deg, rgba(0,0,60,0.7) 0%, rgba(0,0,0,0.8) 100%)',
          padding: '16px',
          borderRadius: '8px',
          border: '2px solid rgba(255,255,255,0.2)',
          boxShadow: 'inset 0 0 15px rgba(0,0,0,0.5)',
          position: 'relative',
        }}
      >
        <Box
          style={{
            position: 'absolute',
            top: '0',
            left: '0',
            width: '100%',
            height: '100%',
            background:
              'linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0) 50%)',
            zIndex: 0,
            pointerEvents: 'none',
          }}
        />

        <div style={{ position: 'relative', zIndex: 1 }}>
          <Text
            c='#FFCC00'
            style={{
              marginBottom: '10px',
              fontWeight: 600,
              textShadow: '1px 1px 1px rgba(0,0,0,0.8)',
              fontSize: '1rem',
            }}
          >
            Predefined Points
          </Text>

          <Group grow mb='md'>
            {[200, 400, 600, 800, 1000].map((value) => (
              <Button
                key={value}
                onClick={() => setDeltaRef(value)}
                style={{
                  background:
                    deltaRef === value
                      ? 'linear-gradient(to bottom, #FFCC00, #E6B800)'
                      : 'linear-gradient(to bottom, rgba(0,0,0,0.4), rgba(0,0,0,0.6))',
                  color: deltaRef === value ? '#000080' : '#FFCC00',
                  fontWeight: 'bold',
                  boxShadow:
                    deltaRef === value
                      ? '0 0 10px rgba(255,204,0,0.4), inset 0 0 5px rgba(255,255,255,0.3)'
                      : '0 0 5px rgba(255,204,0,0.2)',
                  border:
                    deltaRef === value
                      ? '1px solid #E6B800'
                      : '1px solid rgba(255,204,0,0.5)',
                  transition: 'all 0.2s ease',
                  padding: '8px 0',
                  minWidth: '40px',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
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
            styles={{
              label: {
                color: '#FFCC00',
                marginBottom: '6px',
                fontWeight: 600,
                textShadow: '1px 1px 1px rgba(0,0,0,0.8)',
              },
              input: {
                background: 'rgba(0,0,0,0.6)',
                borderColor: '#FFCC00',
                color: 'white',
                fontWeight: 500,
                boxShadow: 'inset 0 0 5px rgba(0,0,0,0.5)',
                fontSize: '1.2rem',
              },
            }}
            style={{ marginBottom: '20px' }}
          />

          <Text
            c='#FFCC00'
            style={{
              marginBottom: '10px',
              fontWeight: 600,
              textShadow: '1px 1px 1px rgba(0,0,0,0.8)',
              fontSize: '1rem',
            }}
          >
            Select Team
          </Text>

          {/* Team Selection */}
          <Box
            style={{
              background: 'rgba(0,0,0,0.3)',
              padding: '12px',
              borderRadius: '6px',
              marginBottom: '15px',
            }}
          >
            <Select
              label='Select a team'
              placeholder='Choose team'
              value={selectedTeam}
              onChange={setSelectedTeam}
              data={teams.map((team) => ({ value: team.id, label: team.name }))}
              styles={{
                label: {
                  color: '#FFCC00',
                  marginBottom: '6px',
                  fontWeight: 600,
                  textShadow: '1px 1px 1px rgba(0,0,0,0.8)',
                },
                input: {
                  background: 'rgba(0,0,0,0.6)',
                  borderColor: '#FFCC00',
                  color: 'white',
                  fontWeight: 500,
                  boxShadow: 'inset 0 0 5px rgba(0,0,0,0.5)',
                  fontSize: '1.2rem',
                },
                dropdown: {
                  background: 'rgba(0,0,20,0.9)',
                  borderColor: '#FFCC00',
                  boxShadow: '0 0 15px rgba(255,204,0,0.3)',
                },
                option: {
                  'color': '#FFCC00',
                  '&[data-selected]': {
                    background: 'linear-gradient(to bottom, #FFCC00, #E6B800)',
                    color: '#000080',
                    fontWeight: 'bold',
                  },
                  '&[data-hovered]': {
                    background: 'rgba(255,204,0,0.2)',
                  },
                },
              }}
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
            style={{
              background: pointsAdded
                ? 'linear-gradient(to bottom, #00AA00, #008800)'
                : 'linear-gradient(to bottom, #FFCC00, #E6B800)',
              color: '#000080',
              fontWeight: 'bold',
              fontSize: '1.1rem',
              boxShadow:
                '0 0 10px rgba(255,204,0,0.4), inset 0 0 5px rgba(255,255,255,0.3)',
              border: '1px solid #E6B800',
              transition: 'all 0.3s ease',
              opacity: !selectedTeam ? 0.5 : 1,
            }}
            className='add-points-button'
          >
            {pointsAdded
              ? 'Points Added & Game Saved!'
              : deltaRef >= 0
              ? `Add ${deltaRef} Points`
              : `Subtract ${Math.abs(deltaRef)} Points`}
          </Button>
        </div>
      </Box>

      <style jsx global>{`
        .game-button:hover {
          transform: scale(1.03);
          box-shadow: 0 0 15px rgba(255, 204, 0, 0.6),
            inset 0 0 8px rgba(255, 255, 255, 0.4);
        }

        .score-button:hover {
          background: rgba(255, 204, 0, 0.1);
          box-shadow: 0 0 15px rgba(255, 204, 0, 0.3);
        }

        .control-button-active:hover {
          transform: scale(1.03);
          box-shadow: 0 0 20px rgba(6, 12, 233, 0.6),
            inset 0 0 8px rgba(255, 255, 255, 0.3);
        }
      `}</style>
    </Stack>
  );
}

export default ControlPanel;
