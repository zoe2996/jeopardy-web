"use client";

import { Card, Grid, Text, Title, Box } from "@mantine/core";
import { Team } from "@/types/game";

export function Scoreboard({ teams }: { teams: Team[] }) {
  return (
    <Box>
      <Title order={4} c="#FFCC00" style={{ 
        textAlign: "center", 
        textTransform: "uppercase",
        fontFamily: "'ITC Korinna', 'Times New Roman', serif",
        borderBottom: "3px solid #FFCC00",
        paddingBottom: "8px",
        marginBottom: "12px",
        textShadow: "2px 2px 3px rgba(0,0,0,0.8), 0 0 10px rgba(255,204,0,0.3)",
        letterSpacing: "1px",
        fontSize: "1.5rem"
      }}>
        Scoreboard
      </Title>
      <Grid gutter="sm">
        {teams.map((t) => (
          <Grid.Col key={t.id} span={{ base: 6, sm: 4, md: 3 }}>
            <Card 
              withBorder 
              radius="sm" 
              style={{ 
                background: "linear-gradient(135deg, #000080 0%, #060CE9 50%, #000080 100%)", 
                borderColor: "#FFFFFF",
                borderWidth: "3px",
                padding: "12px 8px",
                textAlign: "center",
                boxShadow: "0 0 15px rgba(0,0,100,0.7), inset 0 0 10px rgba(0,0,0,0.5)",
                position: "relative",
              }}
            >
              {/* Score card shine effect */}
              <Box 
                style={{ 
                  position: "absolute",
                  top: "0",
                  left: "0",
                  width: "100%",
                  height: "100%",
                  background: "linear-gradient(135deg, rgba(255,255,255,0.15) 0%, rgba(255,255,255,0) 50%)",
                  zIndex: 1,
                  pointerEvents: "none"
                }}
              />
              
              <Text fw={700} c="#FFFFFF" style={{ 
                fontSize: "1.3rem", 
                marginBottom: "6px",
                fontFamily: "'ITC Korinna', 'Times New Roman', serif",
                textShadow: "1px 1px 2px rgba(0,0,0,0.8)",
                position: "relative",
                zIndex: 2
              }}>
                {t.name}
              </Text>
              <Title order={2} c="#FFCC00" style={{ 
                fontFamily: "'Swiss911', 'Impact', 'Arial Narrow', sans-serif",
                textShadow: "2px 2px 3px rgba(0,0,0,0.8), 0 0 10px rgba(255,204,0,0.3)",
                fontSize: "2.5rem",
                position: "relative",
                zIndex: 2
              }}>
                {t.score}
              </Title>
              
              {/* Pulsing glow effect for scores */}
              <Box 
                style={{ 
                  position: "absolute",
                  bottom: "0",
                  left: "0",
                  width: "100%",
                  height: "50%",
                  background: "radial-gradient(ellipse at center, rgba(255,204,0,0.2) 0%, rgba(255,204,0,0) 70%)",
                  animation: "pulse 2s infinite ease-in-out",
                  zIndex: 1,
                  pointerEvents: "none"
                }}
              />
            </Card>
          </Grid.Col>
        ))}
      </Grid>
      
      <style jsx global>{`
        @keyframes pulse {
          0% { opacity: 0.2; }
          50% { opacity: 0.5; }
          100% { opacity: 0.2; }
        }
      `}</style>
    </Box>
  );
}

export default Scoreboard;


