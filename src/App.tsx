import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, RefreshCw, Terminal, Music } from 'lucide-react';

const GRID_SIZE = 20;
const INITIAL_SNAKE = [{ x: 10, y: 10 }];
const INITIAL_DIRECTION = { x: 0, y: -1 };
const GAME_SPEED = 70;

const TRACKS = [
  { id: 1, title: "SYS_AUDIO_01.WAV", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3" },
  { id: 2, title: "SYS_AUDIO_02.WAV", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3" },
  { id: 3, title: "SYS_AUDIO_03.WAV", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3" },
];

export default function App() {
  // --- Music Player State ---
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTrack, setCurrentTrack] = useState(0);

  // --- Snake Game State ---
  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [direction, setDirection] = useState(INITIAL_DIRECTION);
  const [food, setFood] = useState({ x: 15, y: 5 });
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);

  const directionRef = useRef(direction);
  const lastProcessedDirRef = useRef(direction);

  // --- Music Player Logic ---
  useEffect(() => {
    if (isPlaying) {
      audioRef.current?.play().catch(e => console.error("AUDIO_STREAM_ERR", e));
    } else {
      audioRef.current?.pause();
    }
  }, [isPlaying, currentTrack]);

  const handleSkip = () => {
    setCurrentTrack((prev) => (prev + 1) % TRACKS.length);
  };

  const handlePrev = () => {
    setCurrentTrack((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
  };

  // --- Snake Game Logic ---
  useEffect(() => {
    directionRef.current = direction;
  }, [direction]);

  const generateFood = (currentSnake: {x: number, y: number}[]) => {
    let newFood;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE)
      };
      if (!currentSnake.some(seg => seg.x === newFood.x && seg.y === newFood.y)) {
        break;
      }
    }
    return newFood;
  };

  const startGame = () => {
    setGameStarted(true);
    if (!isPlaying) setIsPlaying(true);
  };

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    directionRef.current = INITIAL_DIRECTION;
    lastProcessedDirRef.current = INITIAL_DIRECTION;
    setFood(generateFood(INITIAL_SNAKE));
    setScore(0);
    setGameOver(false);
    setGameStarted(true);
    if (!isPlaying) setIsPlaying(true);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) {
        e.preventDefault();
      }

      if (!gameStarted && e.key === ' ') {
        startGame();
        return;
      }

      if (gameOver && e.key === ' ') {
        resetGame();
        return;
      }

      const lastDir = lastProcessedDirRef.current;
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (lastDir.y === 0) setDirection({ x: 0, y: -1 });
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (lastDir.y === 0) setDirection({ x: 0, y: 1 });
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (lastDir.x === 0) setDirection({ x: -1, y: 0 });
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (lastDir.x === 0) setDirection({ x: 1, y: 0 });
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameStarted, gameOver, isPlaying]);

  useEffect(() => {
    if (!gameStarted || gameOver) return;

    const moveSnake = () => {
      setSnake(prev => {
        const head = prev[0];
        const currentDir = directionRef.current;
        lastProcessedDirRef.current = currentDir;

        const newHead = { x: head.x + currentDir.x, y: head.y + currentDir.y };

        if (
          newHead.x < 0 || newHead.x >= GRID_SIZE ||
          newHead.y < 0 || newHead.y >= GRID_SIZE ||
          prev.some(seg => seg.x === newHead.x && seg.y === newHead.y)
        ) {
          setGameOver(true);
          setHighScore(h => Math.max(h, score));
          return prev;
        }

        const newSnake = [newHead, ...prev];
        
        if (newHead.x === food.x && newHead.y === food.y) {
          setScore(s => s + 10);
          setFood(generateFood(newSnake));
        } else {
          newSnake.pop();
        }

        return newSnake;
      });
    };

    const interval = setInterval(moveSnake, GAME_SPEED);
    return () => clearInterval(interval);
  }, [gameStarted, gameOver, food, score]);

  return (
    <div className="min-h-screen bg-black text-[#00FFFF] flex flex-col items-center justify-center relative overflow-hidden pb-24 static-noise font-sans uppercase">
      {/* Audio Element */}
      <audio 
        ref={audioRef} 
        src={TRACKS[currentTrack].url} 
        onEnded={handleSkip}
      />

      {/* Header / Score */}
      <div className="mb-8 flex items-center justify-between w-full max-w-[500px] px-4 z-10">
        <div className="flex flex-col">
          <span className="text-[#FF00FF] text-2xl tracking-widest font-bold mb-1">DATA_YIELD</span>
          <span 
            className="text-7xl text-[#00FFFF] relative glitch-anim"
            data-text={score}
          >
            {score}
          </span>
        </div>
        <div className="flex flex-col items-end">
          <span className="text-[#FF00FF] text-2xl tracking-widest font-bold mb-1 flex items-center gap-2">
            <Terminal size={20} /> MAX_OVERRIDE
          </span>
          <span 
            className="text-7xl text-[#00FFFF] relative glitch-anim"
            data-text={highScore}
          >
            {highScore}
          </span>
        </div>
      </div>

      {/* Game Board */}
      <div 
        className="grid bg-black border-4 border-[#FF00FF] relative z-10 screen-tear crt"
        style={{ 
          gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
          width: 'min(90vw, 500px)',
          height: 'min(90vw, 500px)'
        }}
      >
        {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => {
          const x = i % GRID_SIZE;
          const y = Math.floor(i / GRID_SIZE);
          const snakeIndex = snake.findIndex(seg => seg.x === x && seg.y === y);
          const isSnake = snakeIndex !== -1;
          const isHead = snakeIndex === 0;
          const isFood = food.x === x && food.y === y;

          return (
            <div 
              key={i} 
              className={`w-full h-full ${
                isHead ? 'bg-white z-10' :
                isSnake ? 'bg-[#FF00FF]' : 
                isFood ? 'bg-[#00FFFF] animate-pulse' : 
                'border-[1px] border-[#00FFFF]/20'
              }`}
            />
          );
        })}
        
        {/* Overlays */}
        {(!gameStarted || gameOver) && (
          <div className="absolute inset-0 bg-black/90 flex flex-col items-center justify-center z-20">
            {gameOver ? (
              <>
                <h2 className="text-7xl text-[#FF00FF] mb-2 tracking-widest glitch-anim" data-text="SYS_FAILURE">SYS_FAILURE</h2>
                <p className="text-3xl text-[#00FFFF] mb-8">FINAL_YIELD: {score}</p>
                <button 
                  onClick={resetGame}
                  className="px-8 py-4 bg-black border-4 border-[#00FFFF] text-[#00FFFF] hover:bg-[#00FFFF] hover:text-black transition-none flex items-center gap-3 text-3xl tracking-widest"
                >
                  <RefreshCw size={28} /> REBOOT_SEQ
                </button>
              </>
            ) : (
              <>
                <h2 className="text-7xl text-[#00FFFF] mb-8 tracking-widest glitch-anim" data-text="ENTITY_0xSNAKE">ENTITY_0xSNAKE</h2>
                <button 
                  onClick={startGame}
                  className="px-8 py-4 bg-black border-4 border-[#FF00FF] text-[#FF00FF] hover:bg-[#FF00FF] hover:text-black transition-none flex items-center gap-3 text-3xl tracking-widest"
                >
                  <Play size={28} /> INIT_SEQUENCE
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {/* Music Player Bottom Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-black border-t-4 border-[#00FFFF] p-4 z-50 screen-tear">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-4">
          
          {/* Track Info */}
          <div className="flex items-center gap-4 flex-1 min-w-0">
            <div className="w-14 h-14 bg-[#FF00FF] flex items-center justify-center shrink-0">
              <Music className="text-black" size={32} />
            </div>
            <div className="truncate">
              <h3 className="text-[#00FFFF] text-2xl truncate glitch-anim" data-text={TRACKS[currentTrack].title}>
                {TRACKS[currentTrack].title}
              </h3>
              <p className="text-[#FF00FF] text-lg tracking-widest mt-1">AUDIO_STREAM_ACTIVE</p>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-4 sm:gap-8 flex-1 justify-center">
            <button onClick={handlePrev} className="text-[#00FFFF] hover:text-[#FF00FF] hover:scale-110 transition-none">
              <SkipBack size={36} />
            </button>
            <button 
              onClick={() => setIsPlaying(!isPlaying)} 
              className="w-16 h-16 bg-black border-4 border-[#FF00FF] text-[#FF00FF] flex items-center justify-center hover:bg-[#FF00FF] hover:text-black transition-none shrink-0"
            >
              {isPlaying ? <Pause size={36} /> : <Play size={36} className="ml-1" />}
            </button>
            <button onClick={handleSkip} className="text-[#00FFFF] hover:text-[#FF00FF] hover:scale-110 transition-none">
              <SkipForward size={36} />
            </button>
          </div>

          {/* Volume / Visualizer Placeholder */}
          <div className="hidden sm:flex items-center gap-3 flex-1 justify-end">
            <Volume2 className="text-[#FF00FF]" size={28} />
            <div className="w-32 h-6 bg-black border-2 border-[#00FFFF] overflow-hidden relative">
              <div className="w-3/4 h-full bg-[#FF00FF] animate-pulse"></div>
              <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0IiBoZWlnaHQ9IjQiPgo8cmVjdCB3aWR0aD0iNCIgaGVpZ2h0PSI0IiBmaWxsPSJ0cmFuc3BhcmVudCI+PC9yZWN0Pgo8cmVjdCB3aWR0aD0iMSIgaGVpZ2h0PSI0IiBmaWxsPSIjMDAwIj48L3JlY3Q+Cjwvc3ZnPg==')] opacity-50 pointer-events-none"></div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
