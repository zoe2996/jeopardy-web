import { readFile } from 'fs/promises';
import { NextResponse } from 'next/server';
import path from 'path';

export async function GET() {
  try {
    // Path to the gameSession.json file
    const filePath = path.join(process.cwd(), 'src', 'data', 'gameSession.json');
    
    // Read the file
    const data = await readFile(filePath, 'utf8');
    
    // Parse the JSON data
    const gameState = JSON.parse(data);
    
    return NextResponse.json(gameState);
  } catch (error) {
    console.error('Error loading game state:', error);
    
    // If the file doesn't exist or there's an error, return an empty state
    return NextResponse.json({ teams: [], revealedClues: {} });
  }
}
