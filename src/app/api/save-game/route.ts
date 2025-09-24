import { writeFile } from 'fs/promises';
import { NextResponse } from 'next/server';
import path from 'path';

export async function POST(request: Request) {
  try {
    const data = await request.json();
    
    // Path to the gameSession.json file
    const filePath = path.join(process.cwd(), 'src', 'data', 'gameSession.json');
    
    // Write the data to the file
    await writeFile(filePath, JSON.stringify(data, null, 2), 'utf8');
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error saving game state:', error);
    return NextResponse.json({ success: false, error: 'Failed to save game state' }, { status: 500 });
  }
}
