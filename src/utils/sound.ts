// Sound utility functions

// Global mute state
let isMuted = false;

// Get mute state
export const getMuteState = (): boolean => isMuted;

// Toggle mute state
export const toggleMute = (): boolean => {
  isMuted = !isMuted;
  
  // Apply mute state to all active looping sounds
  Object.values(loopingSounds).forEach(audio => {
    audio.muted = isMuted;
  });
  
  return isMuted;
};

// Set mute state explicitly
export const setMute = (muted: boolean): void => {
  isMuted = muted;
  
  // Apply mute state to all active looping sounds
  Object.values(loopingSounds).forEach(audio => {
    audio.muted = isMuted;
  });
};

// Preload sounds for better performance
const soundCache: Record<string, HTMLAudioElement> = {};

// Sound paths
export const SOUNDS = {
  QUESTION_SELECT: '/sounds/question-select.mp3',
  POINTS_ADD: '/sounds/points-add.mp3',
  POINTS_SUBTRACT: '/sounds/points-subtract.mp3',
  REVEAL_ANSWER: '/sounds/reveal-answer.mp3',
  GAME_BOARD: '/sounds/game-board.mp3',
  BUZZER: '/sounds/buzzer.mp3',
};

// Preload all sounds
export const preloadSounds = (): void => {
  if (typeof window === 'undefined') return;
  
  Object.values(SOUNDS).forEach(soundPath => {
    const audio = new Audio(soundPath);
    soundCache[soundPath] = audio;
    audio.load();
  });
};

// Store active looping sounds for reference
const loopingSounds: Record<string, HTMLAudioElement> = {};

// Store active timed sound sequences for cancellation
interface TimedSoundSequence {
  firstAudio: HTMLAudioElement;
  timeoutId: number;
  secondSoundPath: string;
}

let activeTimedSequence: TimedSoundSequence | null = null;

// Play a sound
export const playSound = (soundPath: string, volume = 1.0): Promise<void> => {
  if (typeof window === 'undefined') return Promise.resolve();
  
  console.log(`Attempting to play sound: ${soundPath}`);
  
  try {
    // If user hasn't interacted yet, queue the sound for later
    if (!userHasInteracted) {
      console.log(`User hasn't interacted yet, queueing sound: ${soundPath}`);
      pendingSounds.push({ path: soundPath, volume, loop: false });
      return Promise.resolve();
    }
    
    let audio = soundCache[soundPath];
    
    // If the sound isn't cached, create and cache it
    if (!audio) {
      audio = new Audio(soundPath);
      soundCache[soundPath] = audio;
    }
    
    // Reset the audio to the beginning
    audio.currentTime = 0;
    audio.volume = volume;
    audio.muted = isMuted; // Apply current mute state
    
    // Play the sound and return a promise that resolves when the sound ends
    return new Promise((resolve, reject) => {
      const onEnded = () => {
        audio.removeEventListener('ended', onEnded);
        resolve();
      };
      
      audio.addEventListener('ended', onEnded);
      
      console.log(`Playing sound: ${soundPath}`);
      audio.play()
        .then(() => {
          console.log(`Successfully started playing: ${soundPath}`);
        })
        .catch(error => {
          console.error(`Error playing sound ${soundPath}:`, error);
          // If autoplay was prevented, queue the sound for later
          if (error.name === 'NotAllowedError') {
            console.log('Autoplay prevented, queueing sound for later');
            pendingSounds.push({ path: soundPath, volume, loop: false });
          }
          reject(error);
        });
    });
  } catch (error) {
    console.error(`Error with sound ${soundPath}:`, error);
    return Promise.reject(error);
  }
};

// Track if user has interacted with the page
let userHasInteracted = false;

// Set user interaction flag when any user interaction happens
if (typeof window !== 'undefined') {
  const interactionEvents = ['click', 'touchstart', 'keydown'];
  interactionEvents.forEach(event => {
    window.addEventListener(event, () => {
      userHasInteracted = true;
      // Try to play any pending sounds
      tryPlayPendingSounds();
    }, { once: false, passive: true });
  });
}

// Store sounds that are waiting for user interaction
const pendingSounds: Array<{path: string, volume: number, loop: boolean}> = [];

// Try to play sounds that were blocked by autoplay policy
export function tryPlayPendingSounds() {
  if (!userHasInteracted || typeof window === 'undefined') return;
  
  console.log('User has interacted, trying to play pending sounds:', pendingSounds.length);
  
  // Clone and clear the array to avoid potential infinite loops
  const soundsToPlay = [...pendingSounds];
  pendingSounds.length = 0;
  
  soundsToPlay.forEach(sound => {
    console.log('Playing pending sound:', sound.path);
    if (sound.loop) {
      playLoopingSound(sound.path, sound.volume);
    } else {
      playSound(sound.path, sound.volume);
    }
  });
}

// Play a sound in a loop continuously
export const playLoopingSound = (soundPath: string, volume = 1.0): void => {
  if (typeof window === 'undefined') return;
  
  console.log(`Attempting to play looping sound: ${soundPath}`);
  
  try {
    // If user hasn't interacted yet, queue the sound for later
    if (!userHasInteracted) {
      console.log(`User hasn't interacted yet, queueing sound: ${soundPath}`);
      pendingSounds.push({ path: soundPath, volume, loop: true });
      return;
    }
    
    // Stop any existing instance of this sound that might be looping
    if (loopingSounds[soundPath]) {
      loopingSounds[soundPath].pause();
    }
    
    // Create or get the audio element
    let audio = soundCache[soundPath];
    if (!audio) {
      audio = new Audio(soundPath);
      soundCache[soundPath] = audio;
    }
    
    // Configure for looping
    audio.loop = true;
    audio.volume = volume;
    audio.currentTime = 0;
    audio.muted = isMuted; // Apply current mute state
    
    // Play the sound
    console.log(`Playing looping sound: ${soundPath}`);
    audio.play()
      .then(() => {
        console.log(`Successfully started playing: ${soundPath}`);
      })
      .catch(error => {
        console.error(`Error playing looping sound ${soundPath}:`, error);
        // If autoplay was prevented, queue the sound for later
        if (error.name === 'NotAllowedError') {
          console.log('Autoplay prevented, queueing sound for later');
          pendingSounds.push({ path: soundPath, volume, loop: true });
        }
      });
    
    // Store reference to the looping sound
    loopingSounds[soundPath] = audio;
  } catch (error) {
    console.error(`Error with looping sound ${soundPath}:`, error);
  }
};

// Stop a looping sound
export const stopLoopingSound = (soundPath: string): void => {
  if (typeof window === 'undefined') return;
  
  if (loopingSounds[soundPath]) {
    loopingSounds[soundPath].pause();
    loopingSounds[soundPath].currentTime = 0;
    delete loopingSounds[soundPath];
  }
};

// Play a sound for a specific duration and then play another sound
export const playTimedSoundSequence = (
  firstSoundPath: string, 
  duration: number, 
  secondSoundPath: string, 
  onComplete?: () => void
): void => {
  if (typeof window === 'undefined') return;
  
  // Cancel any existing timed sequence first
  cancelTimedSoundSequence();
  
  console.log(`Attempting to play timed sound sequence: ${firstSoundPath} -> ${secondSoundPath}`);
  
  // If user hasn't interacted yet, queue both sounds for later
  if (!userHasInteracted) {
    console.log(`User hasn't interacted yet, queueing sound sequence`);
    // We can't queue a sequence directly, so we'll just queue the first sound
    // and rely on user interaction to trigger it
    pendingSounds.push({ path: firstSoundPath, volume: 1.0, loop: false });
    return;
  }
  
  try {
    // Play the first sound
    const firstAudio = soundCache[firstSoundPath] || new Audio(firstSoundPath);
    soundCache[firstSoundPath] = firstAudio;
    firstAudio.currentTime = 0;
    firstAudio.loop = true; // Set to loop so it plays continuously for the duration
    firstAudio.muted = isMuted; // Apply current mute state
    
    // Start playing the first sound
    console.log(`Playing first sound in sequence: ${firstSoundPath}`);
    firstAudio.play()
      .then(() => {
        console.log(`Successfully started playing first sound: ${firstSoundPath}`);
        
        // After the specified duration, stop the first sound and play the second sound
        const timeoutId = window.setTimeout(() => {
          console.log(`Time's up, switching to second sound: ${secondSoundPath}`);
          // Stop the first sound
          firstAudio.pause();
          firstAudio.loop = false;
          
          // Play the second sound
          playSound(secondSoundPath).then(() => {
            // Call the onComplete callback if provided
            if (onComplete) {
              onComplete();
            }
          });
          
          // Clear the active sequence reference
          activeTimedSequence = null;
        }, duration);
        
        // Store the active sequence for potential cancellation
        activeTimedSequence = {
          firstAudio,
          timeoutId,
          secondSoundPath
        };
      })
      .catch(error => {
        console.error(`Error playing first sound ${firstSoundPath}:`, error);
        // If autoplay was prevented, queue the sound for later
        if (error.name === 'NotAllowedError') {
          console.log('Autoplay prevented, queueing sound for later');
          pendingSounds.push({ path: firstSoundPath, volume: 1.0, loop: false });
        }
      });
  } catch (error) {
    console.error(`Error with sound sequence:`, error);
  }
};

// Cancel any active timed sound sequence
export const cancelTimedSoundSequence = (): void => {
  if (!activeTimedSequence) return;
  
  console.log('Cancelling active timed sound sequence');
  
  // Clear the timeout
  window.clearTimeout(activeTimedSequence.timeoutId);
  
  // Stop the first sound
  if (activeTimedSequence.firstAudio) {
    activeTimedSequence.firstAudio.pause();
    activeTimedSequence.firstAudio.loop = false;
  }
  
  // Clear the reference
  activeTimedSequence = null;
};
